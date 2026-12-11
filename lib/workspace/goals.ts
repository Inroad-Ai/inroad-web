"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { loadState } from "@/lib/mock/store";

import {
  activeGoals,
  checkGoal,
  hasRoom,
  LIMIT_MESSAGE,
  statusOf,
  type GoalCheck,
} from "@/lib/journeys/goals";

import { currentUserId, useUserState } from "./store";
import type { Goal, JourneyKey } from "./types";

const NONE: Goal[] | null = null;
const NO_ACTIVE: string | null = null;

type CurrentUser = {
  id: string;
  user: ReturnType<typeof loadState>["users"][string] | null;
  firstName: string;
  fullName: string;
};

const SERVER_USER: CurrentUser = { id: "anon", user: null, firstName: "", fullName: "" };
let lastUser: CurrentUser = SERVER_USER;

function readCurrentUser(): CurrentUser {
  const id = currentUserId();
  const user = loadState().users[id] ?? null;
  const first = user?.profile?.first_name ?? user?.email.split("@")[0] ?? "";
  const fullName = `${first} ${user?.profile?.last_name ?? ""}`.trim();
  if (
    lastUser.id === id &&
    lastUser.user === user &&
    lastUser.firstName === first &&
    lastUser.fullName === fullName
  ) {
    return lastUser;
  }
  lastUser = { id, user, firstName: first, fullName };
  return lastUser;
}

const subscribeNever = () => () => {};

/**
 * The signed-in mock user, read from the mock store. The server and the first
 * client render see an empty user, so hydration matches; the real one follows.
 */
export function useCurrentUser(): CurrentUser {
  return useSyncExternalStore(subscribeNever, readCurrentUser, () => SERVER_USER);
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
    goals.find((g) => g.id === activeId && statusOf(g) === "active") ??
    activeGoals(goals)[0] ??
    null;

  const save = useCallback((next: Goal[]) => setStored(next), [setStored]);

  /** Adds a goal after checking it. A close match is only added when `force` is set. */
  const addGoal = useCallback(
    (text: string, journey: JourneyKey, force = false): GoalCheck => {
      const check = checkGoal(text, goals);
      if (!check.ok && !(check.reason === "similar" && force)) return check;
      if (!hasRoom(goals)) {
        return { ok: false, reason: "limit", message: LIMIT_MESSAGE };
      }
      const goal: Goal = {
        id: `goal-${Date.now().toString(36)}`,
        text: text.trim(),
        journey,
        paused: false,
        createdAt: Date.now(),
      };
      save([...goals, goal]);
      setActiveId(goal.id);
      return { ok: true };
    },
    [goals, save, setActiveId],
  );

  const patch = useCallback(
    (id: string, change: Partial<Goal>) =>
      save(goals.map((g) => (g.id === id ? { ...g, ...change } : g))),
    [goals, save],
  );

  /** Changes the text or journey. Runs the same checks as adding. */
  const editGoal = useCallback(
    (id: string, text: string, journey: JourneyKey, force = false): GoalCheck => {
      const check = checkGoal(text, goals, id);
      if (!check.ok && !(check.reason === "similar" && force)) return check;
      patch(id, { text: text.trim(), journey });
      return { ok: true };
    },
    [goals, patch],
  );

  /** Pausing or finishing frees a slot. Resuming or reopening needs one. */
  const withRoom = useCallback(
    (id: string, change: Partial<Goal>): GoalCheck => {
      if (!hasRoom(goals)) return { ok: false, reason: "limit", message: LIMIT_MESSAGE };
      patch(id, change);
      return { ok: true };
    },
    [goals, patch],
  );

  const remove = useCallback((id: string) => save(goals.filter((g) => g.id !== id)), [goals, save]);

  return {
    goals,
    active,
    hasGoal: goals.length > 0,
    /** With no goal, the product behaves like Explore. */
    journey: (active?.journey ?? "explore") as JourneyKey,
    setActive: setActiveId,
    addGoal,
    editGoal,
    remove,
    pause: (id: string) => patch(id, { paused: true }),
    resume: (id: string) => withRoom(id, { paused: false }),
    finish: (id: string) => patch(id, { done: true }),
    reopen: (id: string) => withRoom(id, { done: false, paused: false }),
  };
}
