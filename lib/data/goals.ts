"use client";

import { fetchGoals, fetchMe, fetchProfile } from "@/lib/api-client/client";
import type { Goal, JourneyKey } from "@/lib/workspace/types";

import { dataSource } from "./flags";
import { useLive } from "./use-live";

const NONE: Goal[] = [];

/** The signed-in user's goals from the API. Empty until loaded or in mock mode. */
export function useLiveGoals(): { goals: Goal[]; loaded: boolean; failed: boolean } {
  const live = dataSource("companies") === "live";
  const state = useLive(
    async (token, signal) =>
      (await fetchGoals(token, signal)).map<Goal>((g) => ({
        id: g.id,
        text: g.title,
        journey: g.journey as JourneyKey,
        paused: g.status === "paused",
        done: g.status === "done",
        intent: g.intent,
        createdAt: Date.parse(g.created_at),
      })),
    "goals",
    live,
  );
  return state.status === "ready"
    ? { goals: state.data, loaded: true, failed: false }
    : { goals: NONE, loaded: false, failed: state.status === "error" };
}

/** Whether a job seeker goal is open. The job data endpoints answer 404 without one.
 * Null until the goals load; always true in mock mode. */
export function useHasJobGoal(): boolean | null {
  const { goals, loaded } = useLiveGoals();
  if (dataSource("companies") !== "live") return true;
  if (!loaded) return null;
  return goals.some((g) => g.journey === "job_seeker" && !g.done);
}

export interface LiveUser {
  email: string;
  firstName: string;
  lastName: string;
  hasProfile: boolean;
}

export function useLiveUser(): LiveUser | null {
  const live = dataSource("companies") === "live";
  const state = useLive(
    async (token, signal) => {
      const [me, profile] = await Promise.all([
        fetchMe(token, signal),
        fetchProfile(token, signal),
      ]);
      return {
        email: me.email,
        firstName: profile?.first_name ?? "",
        lastName: profile?.last_name ?? "",
        hasProfile: Boolean(profile),
      };
    },
    "user",
    live,
  );
  return state.status === "ready" ? state.data : null;
}
