import { matchReason, uniqueReasons } from "@/lib/match-reason";
import type { Company } from "@/lib/types";
import type { Sourced } from "@/lib/workspace/types";

import { WORKPLACE_WORDS } from "./filters";

const REASONS = 2;
const EARLY_FOR_MS = 60 * 60_000;

/** The API sends these two; the generated client does not list them yet. */
type Facts = NonNullable<Company["match_facts"]> & {
  office_days?: string | null;
  other_city?: boolean;
};
type WithFacts = Pick<Company, "match_facts">;

const factsOf = (row: WithFacts): Facts => row.match_facts ?? {};

/** Where the job is done, such as "Berlin, Germany" and "Hybrid". What is not said is left out. */
export function whereParts(row: WithFacts): string[] {
  const { place, workplace } = factsOf(row);
  const how = workplace ? WORKPLACE_WORDS[workplace] : null;
  // "Remote" as a place says no more than the word beside it.
  const named = place && place.toLowerCase() !== how?.toLowerCase() ? place : null;
  return [named, how].flatMap((part) => part || []);
}

/** The same in one sentence. Null when the posting does not say. */
export const whereLine = (row: WithFacts): string | null => whereParts(row).join(". ") || null;

/** Pay and days in the office, in the posting's own words. Null when it says neither. */
export function payLine(row: WithFacts): string | null {
  const { salary, office_days } = factsOf(row);
  return [salary, office_days].filter(Boolean).join(" · ") || null;
}

/** The city of a job outside the person's own, read from "In Coventry, not Manchester". */
function otherCity(row: WithFacts): string | null {
  return /^In (.+), not .+$/.exec(factsOf(row).gap ?? "")?.[1]?.toLowerCase() ?? null;
}

type WithReasons = Pick<Company, "fit_reasons" | "match_facts">;

/** Another city is what to know about a job, so its name is never a reason it fits. */
function aboutThePerson(row: WithReasons): Sourced[] {
  const away = otherCity(row);
  return uniqueReasons((row.fit_reasons ?? []).map(matchReason))
    .filter(({ source, text }) => source !== "public" && !(away && names(text, away)))
    .slice(0, REASONS);
}

const names = (text: string, place: string) => text.toLowerCase().includes(place);

/** Why it fits the person, two at most. Proof that the job exists is not a reason. */
export function fitReasons(row: WithReasons): string[] {
  return aboutThePerson(row).map(({ text }) => text);
}

/** Whether a score is a first guess: the search that saved the job is still reading it. */
export function isEarlyScore(
  row: Pick<Company, "fit_score" | "created_at">,
  searching: boolean,
  now = Date.now(),
): boolean {
  return searching && row.fit_score != null && now - Date.parse(row.created_at) < EARLY_FOR_MS;
}

const STRONG = 80;
const GOOD = 65;

/** The colour of a score. One that can still change has none. */
export function scoreTone(score: number, early: boolean): "success" | "teal" | "neutral" {
  if (early || score < GOOD) return "neutral";
  return score >= STRONG ? "success" : "teal";
}

const PROOF = /^(open role on|hiring post on|funding news)/i;

/** The same two reasons for the job's own page, one line of proof and the gap. */
export function whyItFits(row: WithReasons): {
  reasons: Sourced[];
  proof: Sourced[];
  gap: string | null;
} {
  return {
    reasons: aboutThePerson(row),
    proof: (row.fit_reasons ?? [])
      .filter((line) => PROOF.test(line))
      .map(matchReason)
      .slice(0, 1),
    gap: factsOf(row).gap ?? null,
  };
}
