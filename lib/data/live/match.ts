import { getLatestMatchRun } from "@/lib/api-client/client";

import type { MatchSummary } from "../types";

export async function loadMatch(token: string, signal: AbortSignal): Promise<MatchSummary> {
  let run;
  try {
    run = await getLatestMatchRun(token, signal);
  } catch (caught) {
    if (caught instanceof Error && "status" in caught && caught.status === 404) {
      return { state: "none", checked: null, leftOut: [], suggestions: [], nudges: [], notes: [] };
    }
    throw caught;
  }
  const state =
    run.status === "failed" ? "failed" : run.status === "completed" ? "done" : "running";
  return {
    state,
    runId: run.id,
    finishedAt: run.finished_at,
    saved: run.matched_company_ids.length,
    found: run.matched_company_ids,
    read: run.researched_company_ids,
    stage: run.stage ?? "searching",
    startedAt: run.created_at,
    stopped: run.error_code === "stopped",
    checked: run.checked ?? null,
    leftOut: (run.left_out ?? []).map((o) => ({ name: null, count: o.count, why: o.reason })),
    suggestions: run.suggestions ?? [],
    nudges: run.nudges ?? [],
    notes: run.notes ?? [],
    widenOptions: run.widen_options ?? [],
    ...(run.error ? { error: run.error } : {}),
    ...(run.steps?.length
      ? { steps: run.steps.map((s) => ({ ...s, detail: s.detail ?? null })) }
      : {}),
  };
}
