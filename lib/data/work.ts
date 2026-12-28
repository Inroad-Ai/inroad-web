"use client";

import { useEffect } from "react";

import { fetchGoalWork, type GoalWork } from "@/lib/api-client/client";

import type { Reloadable } from "./types";
import { useLive } from "./use-live";

const RUNNING_MS = 4_000;
const IDLE_MS = 20_000;

/** Everything a goal has running and the last few things it finished, kept current. */
export function useGoalWork(goalId: string | undefined): Reloadable<GoalWork> {
  const live = useLive(
    (token, signal) => fetchGoalWork(goalId ?? "", token, signal),
    `goal-work:${goalId}`,
    goalId !== undefined,
  );
  const { reload } = live;
  const busy = live.status === "ready" && live.data.running.length > 0;
  useEffect(() => {
    if (!goalId) return;
    const timer = setInterval(
      () => {
        if (document.visibilityState === "visible") reload();
      },
      busy ? RUNNING_MS : IDLE_MS,
    );
    return () => clearInterval(timer);
  }, [goalId, busy, reload]);
  return live;
}
