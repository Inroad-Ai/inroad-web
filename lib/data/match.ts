"use client";

import { useEffect } from "react";

import { stopMatchRun } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { stoppingRun } from "@/lib/work/stopped";

import { loadMatch } from "./live/match";
import type { DataState, MatchSummary } from "./types";
import { useHasJobGoal } from "./goals";
import { takeTurn } from "./turns";
import { invalidate, refresh, useLive } from "./use-live";

const POLL_MS = 2000;

/** Ends the search. What it has saved stays. */
export async function stopJobSearch(runId: string): Promise<void> {
  const token = await requireAccessToken();
  await stoppingRun(runId, () => stopMatchRun(runId, token));
  invalidate("match");
  invalidate("compan");
}

export function useMatch(): DataState<MatchSummary> & { reload: () => void } {
  const job = useHasJobGoal();
  const live = useLive(loadMatch, "match", job === true, { shared: true });
  // Each answer sets the next read. Not `live`, which is new on every render: a page with a
  // ticking clock would restart the timer before it ever fired.
  const running = live.status === "ready" && live.data.state === "running" ? live.data : null;
  useEffect(() => {
    if (!running) return;
    // Companies are saved as the scan finds them, so both lists follow it.
    const timer = setTimeout(() => {
      if (!takeTurn("match", POLL_MS)) return;
      invalidate("compan");
      refresh("match");
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [running]);

  if (job === false) {
    return {
      status: "ready",
      data: { state: "none", checked: null, leftOut: [], suggestions: [], nudges: [], notes: [] },
      reload: live.reload,
    };
  }
  return live;
}
