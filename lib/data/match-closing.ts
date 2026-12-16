import type { MatchSummary } from "./types";

// A search older than this is not news on Home any more.
const FRESH_MS = 24 * 60 * 60 * 1000;

export interface ClosingLine {
  runId: string;
  text: string;
  saved: number;
}

/** What Home says once a search has finished, until the person dismisses it. */
export function closingLine(
  match: Pick<MatchSummary, "state" | "runId" | "finishedAt" | "saved">,
  dismissed: string | null,
  now: number,
): ClosingLine | null {
  const { state, runId, finishedAt, saved = 0 } = match;
  if (state !== "done" || !runId || runId === dismissed || !finishedAt) return null;
  if (now - Date.parse(finishedAt) > FRESH_MS) return null;
  const found =
    saved > 0
      ? `${saved} ${saved === 1 ? "company" : "companies"} saved to your goal.`
      : "nothing fit well enough to save this time.";
  return { runId, text: `Your search finished: ${found}`, saved };
}
