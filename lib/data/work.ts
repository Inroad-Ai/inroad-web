"use client";

import { useEffect } from "react";

import {
  fetchGoalWork,
  fetchWorkHistory,
  type GoalWork,
  type WorkHistory,
} from "@/lib/api-client/client";
import { WORK_PAGE, workQueryText, type WorkQuery } from "@/lib/work/history";

import { takeTurn } from "./turns";
import type { Reloadable } from "./types";
import { refresh, useLive } from "./use-live";

const RUNNING_MS = 4_000;
const IDLE_MS = 20_000;

/** Everything a goal has running and the last few things it finished, kept current. */
export function useGoalWork(goalId: string | undefined): Reloadable<GoalWork> {
  const key = `goal-work:${goalId}`;
  const live = useLive(
    (token, signal) => fetchGoalWork(goalId ?? "", token, signal),
    key,
    goalId !== undefined,
    { shared: true },
  );
  const busy = live.status === "ready" && live.data.running.length > 0;
  useEffect(() => {
    if (!goalId) return;
    const every = busy ? RUNNING_MS : IDLE_MS;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && takeTurn(key, every)) refresh(key);
    }, every);
    return () => clearInterval(timer);
  }, [goalId, key, busy]);
  return live;
}

/** What a goal's searches did over a period, narrowed by `query`. `changed` is anything that
 * says the history moved on, such as the newest run that ended. */
export function useWorkHistory(
  goalId: string,
  query: WorkQuery,
  changed: string,
): Reloadable<WorkHistory> {
  return useLive(
    (token, signal) =>
      fetchWorkHistory(
        goalId,
        {
          days: query.days,
          utcOffset: -new Date().getTimezoneOffset(),
          q: query.q.trim() || undefined,
          kind: query.kind || undefined,
          outcome: query.outcome || undefined,
          fromDay: query.from || undefined,
          toDay: query.to || undefined,
          limit: WORK_PAGE,
          offset: (query.page - 1) * WORK_PAGE,
        },
        token,
        signal,
      ),
    `work-history:${goalId}:${workQueryText(query)}:${changed}`,
  );
}
