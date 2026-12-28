import { matchReason, uniqueReasons } from "@/lib/match-reason";
import type { Company } from "@/lib/types";
import type { Sourced } from "@/lib/workspace/types";

import { WORKPLACE_WORDS } from "./filters";

const REASONS = 2;

/** Where the job is done: "Berlin, Germany. Hybrid". Null when the posting does not say. */
export function whereLine(row: Pick<Company, "match_facts">): string | null {
  const { place, workplace } = row.match_facts ?? {};
  const how = workplace ? WORKPLACE_WORDS[workplace] : null;
  // "Remote" as a place says no more than the word beside it.
  const named = place && place.toLowerCase() !== how?.toLowerCase() ? place : null;
  return [named, how].filter(Boolean).join(". ") || null;
}

const aboutThePerson = (raw: string[] | null | undefined): Sourced[] =>
  uniqueReasons((raw ?? []).map(matchReason))
    .filter(({ source }) => source !== "public")
    .slice(0, REASONS);

/** Why it fits the person, two at most. Proof that the job exists is not a reason. */
export function fitReasons(raw: string[] | null | undefined): string[] {
  return aboutThePerson(raw).map(({ text }) => text);
}

const PROOF = /^(open role on|hiring post on|funding news)/i;

/** The same two reasons for the job's own page, one line of proof and the gap. */
export function whyItFits(row: Pick<Company, "fit_reasons" | "match_facts">): {
  reasons: Sourced[];
  proof: Sourced[];
  gap: string | null;
} {
  return {
    reasons: aboutThePerson(row.fit_reasons),
    proof: (row.fit_reasons ?? [])
      .filter((line) => PROOF.test(line))
      .map(matchReason)
      .slice(0, 1),
    gap: row.match_facts?.gap ?? null,
  };
}
