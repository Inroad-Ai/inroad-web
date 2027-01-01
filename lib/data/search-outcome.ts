import type { MatchSummary } from "./types";

const TOP_REASONS = 2;

const openings = (count: number) => `${count} ${count === 1 ? "opening" : "openings"}`;
const jobs = (count: number) => `${count} new ${count === 1 ? "job" : "jobs"}`;

/** One reason openings were left out, with how many. */
export function leftOutLine(entry: MatchSummary["leftOut"][number]): string {
  return entry.count === null ? entry.why : `${entry.count} ${entry.why}`;
}

export interface SearchOutcome {
  headline: string;
  /** The reasons that cost the most openings, for when little or nothing was added. */
  reasons: string[];
  /** What is left to say after those. */
  rest: string[];
}

/** What a finished search did, in the words shown under the button that started it. */
export function searchOutcome(
  match: Pick<MatchSummary, "state" | "checked" | "saved" | "leftOut" | "stopped">,
): SearchOutcome | null {
  if (match.state !== "done") return null;
  const { checked, saved = 0 } = match;
  const added = saved > 0 ? `added ${jobs(saved)}` : "found nothing new that fits you";
  const lines = [...match.leftOut].sort((a, b) => (b.count ?? 0) - (a.count ?? 0)).map(leftOutLine);
  if (match.stopped) {
    const kept = saved > 0 ? `It ${added}.` : "It had found nothing yet.";
    return { headline: `You stopped the last search. ${kept}`, reasons: [], rest: lines };
  }
  return {
    headline: checked ? `We checked ${openings(checked)} and ${added}.` : `The search ${added}.`,
    reasons: lines.slice(0, TOP_REASONS),
    rest: lines.slice(TOP_REASONS),
  };
}
