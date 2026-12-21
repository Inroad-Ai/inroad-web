import { isRunActive } from "@/lib/run-polling";
import type { MatchRunResult, PipelineRunStatus } from "@/lib/types";

export interface MatchRun {
  id: string;
  status: PipelineRunStatus;
  startedAt: number;
  error: string | null;
  matchedCompanyIds: string[];
  timedOut: boolean;
  /** Openings the scan checked, and why it left the rest out. */
  checked: number;
  leftOut: { reason: string; count: number }[];
  /** Why the list may be incomplete (searches that did not answer). */
  notes: string[];
  /** What to change on the profile when nothing fit. */
  suggestions: string[];
  /** The scan never started because the account has no profile. */
  needsProfile?: boolean;
}

const PROFILE_NOT_FOUND = "profile_not_found";

/** True for the API's "no profile yet" refusal, which asks for a different
 * next step than any other failure. Matches on the error code, not its text. */
export function isMissingProfile(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === PROFILE_NOT_FOUND
  );
}

export function fromResult(result: MatchRunResult): Partial<MatchRun> {
  return {
    status: result.status,
    error: result.error,
    matchedCompanyIds: result.matched_company_ids,
    checked: result.checked ?? 0,
    leftOut: result.left_out ?? [],
    notes: result.notes ?? [],
    suggestions: result.suggestions ?? [],
  };
}

/** A run the server already knows about, as the list shows it. */
export function runFromResult(result: MatchRunResult): MatchRun {
  const started = Date.parse(result.started_at ?? result.created_at);
  return {
    id: result.id,
    startedAt: Number.isNaN(started) ? Date.now() : started,
    timedOut: false,
    ...(fromResult(result) as Omit<MatchRun, "id" | "startedAt" | "timedOut">),
  };
}

/** Runs started on this page plus the server's history, newest first. A run
 * known to both keeps its local copy: it is being polled, so it is at least
 * as fresh as the list fetched on load. */
export function mergeRuns(local: MatchRun[], remote: MatchRun[]): MatchRun[] {
  const known = new Set(local.map((run) => run.id));
  const merged = [...local, ...remote.filter((run) => !known.has(run.id))];
  return merged.sort((a, b) => b.startedAt - a.startedAt);
}

/** History runs still going, which the page should pick up polling for. */
export function activeRunIds(remote: MatchRun[], local: MatchRun[]): string[] {
  const known = new Set(local.map((run) => run.id));
  return remote.filter((run) => isRunActive(run.status) && !known.has(run.id)).map((run) => run.id);
}
