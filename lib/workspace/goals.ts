"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import { createGoalRow, renameGoalRow, reorderGoals, setGoalState } from "@/lib/api-client/client";
import { selectedGoal, setSelectedGoal } from "@/lib/api-client/selected-goal";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { dataSource } from "@/lib/data/flags";
import { useLiveGoals, useLiveUser } from "@/lib/data/goals";
import { invalidate } from "@/lib/data/use-live";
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

let syncError: string | null = null;
const errorListeners = new Set<() => void>();

function setSyncError(message: string | null) {
  syncError = message;
  errorListeners.forEach((listener) => listener());
}

function subscribeSyncError(listener: () => void) {
  errorListeners.add(listener);
  return () => {
    errorListeners.delete(listener);
  };
}

/** Why the last goal change did not go through, shared by every screen that shows goals. */
export function useGoalSyncError(): string | null {
  return useSyncExternalStore(
    subscribeSyncError,
    () => syncError,
    () => null,
  );
}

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
  const mock = useSyncExternalStore(subscribeNever, readCurrentUser, () => SERVER_USER);
  const live = useLiveUser();
  if (dataSource("companies") !== "live" || !live) return mock;
  const first = live.firstName || live.email.split("@")[0];
  return { ...mock, firstName: first, fullName: `${first} ${live.lastName}`.trim() };
}

/** Goals for the user. Seeded once from the goal chosen in onboarding. */
export function useGoals() {
  const { user } = useCurrentUser();
  const [stored, setStored] = useUserState<Goal[] | null>("goals", NONE);
  const [activeId, setActiveId] = useUserState<string | null>("activeGoal", NO_ACTIVE);

  const liveMode = dataSource("companies") === "live";
  const liveGoals = useLiveGoals();

  const goals = useMemo<Goal[]>(() => {
    if (liveMode) return liveGoals.goals;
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
  }, [liveMode, liveGoals.goals, stored, user]);

  const active =
    goals.find((g) => g.id === activeId && statusOf(g) === "active") ??
    activeGoals(goals)[0] ??
    null;

  // Goal-scoped API routes act on the selected goal; everything live reloads when it changes.
  const activeGoalId = active?.id ?? null;
  useEffect(() => {
    if (!liveMode) return;
    const before = selectedGoal();
    setSelectedGoal(activeGoalId);
    if (selectedGoal() !== before) invalidate("");
  }, [liveMode, activeGoalId]);

  const save = useCallback((next: Goal[]) => setStored(next), [setStored]);

  const sync = useCallback(<T>(work: (token: string) => Promise<T>, then?: (result: T) => void) => {
    setSyncError(null);
    requireAccessToken()
      .then(work)
      .then((result) => then?.(result))
      .catch(() => setSyncError("That change did not go through. Try again."))
      .finally(() => invalidate("goals"));
  }, []);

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
      if (liveMode) {
        sync(
          (token) => createGoalRow(journey, text, token),
          (created) => setActiveId(created.id),
        );
        return { ok: true };
      }
      save([...goals, goal]);
      setActiveId(goal.id);
      return { ok: true };
    },
    [goals, save, setActiveId, sync],
  );

  const patch = useCallback(
    (id: string, change: Partial<Goal>) => {
      if (liveMode) {
        sync(async (token) => {
          if (change.text !== undefined) await renameGoalRow(id, change.text, token);
          if (change.done === true) await setGoalState(id, "done", token);
          else if (change.paused === true) await setGoalState(id, "pause", token);
          else if (change.paused === false || change.done === false) {
            await setGoalState(id, "resume", token);
          }
        });
        return;
      }
      save(goals.map((g) => (g.id === id ? { ...g, ...change } : g)));
    },
    [goals, save, liveMode, sync],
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

  /** Saves a new priority order, most important first. */
  const reorder = useCallback(
    (ids: string[]) => {
      if (liveMode) {
        sync((token) => reorderGoals(ids, token));
        return;
      }
      const byId = new Map(goals.map((g) => [g.id, g]));
      save(ids.map((id) => byId.get(id)).filter((g): g is Goal => Boolean(g)));
    },
    [goals, save, liveMode, sync],
  );

  const remove = useCallback(
    (id: string) => (liveMode ? patch(id, { done: true }) : save(goals.filter((g) => g.id !== id))),
    [goals, save, liveMode, patch],
  );

  return {
    goals,
    active,
    hasGoal: goals.length > 0,
    goalsLoaded: !liveMode || liveGoals.loaded,
    /** The goals could not be read; screens stop waiting for them. */
    goalsFailed: liveMode && liveGoals.failed,
    /** With no goal, the product behaves like Explore. */
    journey: (active?.journey ?? "explore") as JourneyKey,
    setActive: setActiveId,
    addGoal,
    editGoal,
    reorder,
    remove,
    pause: (id: string) => patch(id, { paused: true }),
    resume: (id: string) => withRoom(id, { paused: false }),
    finish: (id: string) => patch(id, { done: true }),
    reopen: (id: string) => withRoom(id, { done: false, paused: false }),
  };
}
