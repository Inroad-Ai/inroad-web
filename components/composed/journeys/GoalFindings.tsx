"use client";

import { useEffect } from "react";

import { fetchGoalResearch } from "@/lib/api-client/client";
import { useLive } from "@/lib/data/use-live";
import { researchIsBusy } from "@/lib/journeys/research";
import { useGoals } from "@/lib/workspace/goals";

import { FindingsPanel } from "./FindingsPanel";

const POLL_MS = 5_000;

/** The findings of the goal in view, kept current while research runs. Nothing is shown when
 * there are none or they cannot be read: the page is complete without them. */
export function GoalFindings() {
  const goalId = useGoals().active?.id;
  const live = useLive(
    (token, signal) => fetchGoalResearch(goalId ?? "", token, signal),
    `goal-research:${goalId}`,
    goalId !== undefined,
  );
  const busy = live.status === "ready" && researchIsBusy(live.data.plan.status);
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(live.reload, POLL_MS);
    return () => clearInterval(timer);
  }, [busy, live.reload]);

  return live.status === "ready" ? <FindingsPanel findings={live.data.findings} /> : null;
}
