"use client";

import { useCallback, useMemo } from "react";

import { loadState } from "@/lib/mock/store";

import { currentUserId, useUserState } from "./store";
import type { Goal, JourneyKey } from "./types";

const NONE: Goal[] | null = null;
const NO_ACTIVE: string | null = null;

/** The signed-in mock user, read from the mock store. */
export function useCurrentUser() {
  return useMemo(() => {
    const id = currentUserId();
    const user = loadState().users[id] ?? null;
    const first = user?.profile?.first_name ?? user?.email.split("@")[0] ?? "";
    return {
      id,
      user,
      firstName: first,
      fullName: `${first} ${user?.profile?.last_name ?? ""}`.trim(),
    };
  }, []);
}

/** Goals for the user. Seeded once from the goal chosen in onboarding. */
export function useGoals() {
  const { user } = useCurrentUser();
  const [stored, setStored] = useUserState<Goal[] | null>("goals", NONE);
  const [activeId, setActiveId] = useUserState<string | null>("activeGoal", NO_ACTIVE);

  const goals = useMemo<Goal[]>(() => {
    if (stored) return stored;
    if (user?.goal.text && user.goal.journey) {
      return [
        {
          id: "goal-1",
          text: user.goal.text,
          journey: user.goal.journey,
          paused: false,
          createdAt: 0,
        },
      ];
    }
    return [];
  }, [stored, user]);

  const active =
    goals.find((g) => g.id === activeId && !g.paused) ?? goals.find((g) => !g.paused) ?? null;

  const addGoal = useCallback(
    (text: string, journey: JourneyKey) => {
      const goal: Goal = {
        id: `goal-${goals.length + 1}`,
        text,
        journey,
        paused: false,
        createdAt: 0,
      };
      setStored([...goals, goal]);
      setActiveId(goal.id);
    },
    [goals, setStored, setActiveId],
  );

  const setPaused = useCallback(
    (id: string, paused: boolean) =>
      setStored(goals.map((g) => (g.id === id ? { ...g, paused } : g))),
    [goals, setStored],
  );

  return {
    goals,
    active,
    hasGoal: goals.length > 0,
    /** With no goal, the product behaves like Explore. */
    journey: (active?.journey ?? "explore") as JourneyKey,
    setActive: setActiveId,
    addGoal,
    pause: (id: string) => setPaused(id, true),
    resume: (id: string) => setPaused(id, false),
  };
}
