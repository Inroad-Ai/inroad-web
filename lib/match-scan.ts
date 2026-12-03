import { getLatestMatchRun, getMatchRun } from "@/lib/api-client/client";
import { followRun, isRunActive } from "@/lib/run-polling";
import type { MatchRunResult } from "@/lib/types";

/** How long a scan takes, from which every timing sentence in the app is built.
 * Measured 2026-11-30 from 43 completed local runs (p50 24 s, p90 71 s; the runs
 * that saved matches: p50 34 s, p90 89 s). Local runs, not production: re-measure
 * once real traffic exists. Rounded to the scans that save matches. */
export const SCAN_TIMING = { p50Seconds: 35, p90Seconds: 90 };

/** 45 -> "45 seconds", 150 -> "2.5 minutes", 60 -> "1 minute". Under 90
 * seconds reads better as seconds. */
export function formatScanDuration(seconds: number): string {
  if (seconds < 90) return `${Math.round(seconds)} seconds`;
  const minutes = Math.round((seconds / 60) * 2) / 2;
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}

/** "usually about 45 seconds, up to about 2.5 minutes" */
export function usualScanTiming(timing = SCAN_TIMING): string {
  return `usually about ${formatScanDuration(timing.p50Seconds)}, up to about ${formatScanDuration(timing.p90Seconds)}`;
}

export const USUAL_SCAN_TIMING = usualScanTiming();
/** The same, as the start of a sentence: "Usually about 45 seconds, ...". */
export const USUAL_SCAN_SENTENCE = `${USUAL_SCAN_TIMING.charAt(0).toUpperCase()}${USUAL_SCAN_TIMING.slice(1)}`;

// The poll budget outlasts the slowest scans: p90 plus a margin, but never less than the
// API's own ceiling (discovery up to 180 s plus queue time), so a scan the API still allows is
// not abandoned. The first match is saved before its research, so a short interval shows it
// promptly.
const MATCH_POLL_INTERVAL_MS = 1500;
const MATCH_POLL_MARGIN_SECONDS = 60;
const API_SCAN_CEILING_SECONDS = 210;
const MATCH_POLL_MAX_ATTEMPTS = Math.ceil(
  (Math.max(API_SCAN_CEILING_SECONDS, SCAN_TIMING.p90Seconds + MATCH_POLL_MARGIN_SECONDS) * 1000) /
    MATCH_POLL_INTERVAL_MS,
);
// Research of five companies runs in parallel, a few minutes at most.
const RESEARCH_PROGRESS_INTERVAL_MS = 3000;
const RESEARCH_PROGRESS_MAX_ATTEMPTS = 120;

export const isMatchRunActive = isRunActive;

export function elapsedTimingLabel(elapsedSeconds: number): string {
  return elapsedSeconds > SCAN_TIMING.p90Seconds
    ? `${elapsedSeconds}s elapsed, taking longer than usual`
    : `${elapsedSeconds}s elapsed, ${USUAL_SCAN_TIMING}`;
}

/** Polls a match run until it settles (or `until` holds), reporting each
 * poll; null once the poll budget runs out while it is still going. */
export function followMatchRun(
  runId: string,
  token: string,
  {
    signal,
    onPoll,
    until,
  }: {
    signal?: AbortSignal;
    onPoll?: (run: MatchRunResult) => void;
    until?: (run: MatchRunResult) => boolean;
  } = {},
): Promise<MatchRunResult | null> {
  return followRun((poll) => getMatchRun(runId, token, poll), {
    intervalMs: MATCH_POLL_INTERVAL_MS,
    maxAttempts: MATCH_POLL_MAX_ATTEMPTS,
    signal,
    onPoll,
    until,
  });
}

/** The caller's newest match run, followed until its research is done. */
export function followLatestMatchRun(
  token: string,
  { signal, onPoll }: { signal?: AbortSignal; onPoll?: (run: MatchRunResult) => void } = {},
): Promise<MatchRunResult | null> {
  return followRun((poll) => getLatestMatchRun(token, poll), {
    intervalMs: RESEARCH_PROGRESS_INTERVAL_MS,
    maxAttempts: RESEARCH_PROGRESS_MAX_ATTEMPTS,
    signal,
    onPoll,
  });
}
