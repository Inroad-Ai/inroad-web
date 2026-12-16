"use client";

import { useEffect, useMemo } from "react";

import { dataSource } from "./flags";
import { loadMatch } from "./live/match";
import { mockMatch } from "./mock/match";
import type { DataState, MatchSummary } from "./types";
import { useHasJobGoal } from "./goals";
import { invalidate, useLive } from "./use-live";

const POLL_MS = 2000;

export function useMatch(): DataState<MatchSummary> & { reload: () => void } {
  const source = dataSource("companies");
  const job = useHasJobGoal();
  const live = useLive(loadMatch, "match", source === "live" && job === true);
  const mock = useMemo<DataState<MatchSummary>>(() => ({ status: "ready", data: mockMatch() }), []);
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

  if (source === "mock") return { ...mock, reload: live.reload };
  if (job === false) {
    return {
      status: "ready",
      data: { state: "none", checked: null, leftOut: [], suggestions: [], nudges: [], notes: [] },
      reload: live.reload,
    };
  }
  return live;
}
