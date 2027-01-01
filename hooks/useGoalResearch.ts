"use client";

import { useSyncExternalStore } from "react";

import { NO_RESEARCH, researchStore } from "@/lib/journeys/research-store";
import { researchIsBusy, runOutcome } from "@/lib/journeys/research";

const never = () => () => undefined;
const nothing = () => NO_RESEARCH;

/** A goal's research, read again and again while it runs, so each result shows as it is
 * found. Every screen that shows the goal shares it. */
export function useGoalResearch(goalId: string | undefined) {
  const store = goalId ? researchStore(goalId) : null;
  const state = useSyncExternalStore(store?.subscribe ?? never, store?.get ?? nothing, nothing);
  const status = state.research?.plan.status;
  const busy = state.starting || researchIsBusy(status);
  const added = state.items.filter((f) => f.fresh).length;
  return {
    research: state.research,
    items: state.items,
    failed: state.failed,
    busy,
    picked: busy ? state.picked : null,
    startedAt: busy ? state.startedAt : null,
    startError: state.startError,
    /** Said once a run ends in front of the person, never for one that ended earlier. */
    outcome: state.watched && !busy && !state.startError ? runOutcome(status, added) : null,
    start: async (suggestion: number | null, label: string | null = null) =>
      store?.start(suggestion, label),
    reload: async () => store?.read(),
  };
}

export type GoalResearchView = ReturnType<typeof useGoalResearch>;
