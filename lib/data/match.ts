"use client";

import { useEffect } from "react";

import { loadMatch } from "./live/match";
import type { DataState, MatchSummary } from "./types";
import { useHasJobGoal } from "./goals";
import { invalidate, useLive } from "./use-live";

const POLL_MS = 2000;

export function useMatch(): DataState<MatchSummary> & { reload: () => void } {
  const job = useHasJobGoal();
  const live = useLive(loadMatch, "match", job === true);
  const running = live.status === "ready" && live.data.state === "running";
  useEffect(() => {
    if (!running) return;
    // Companies are saved as the scan finds them, so both lists follow it.
    const timer = setTimeout(() => invalidate("compan"), POLL_MS);
    const again = setTimeout(live.reload, POLL_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(again);
    };
  }, [running, live.reload, live]);

  if (job === false) {
    return {
      status: "ready",
      data: { state: "none", checked: null, leftOut: [], suggestions: [], nudges: [], notes: [] },
      reload: live.reload,
    };
  }
  return live;
}
