"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import {
  ApiError,
  createGoalRow,
  deleteGoalRow,
  renameGoalRow,
  reorderGoals,
  setGoalState,
} from "@/lib/api-client/client";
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
  starterIntent,
  starterTitle,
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

  /** Runs a change against the API and waits for it. A failure is returned with the API's own
   * words, so the screen that asked can show it where the person is looking. */
  const apply = useCallback(
    async <T>(work: (token: string) => Promise<T>): Promise<{ ok: true; value: T } | GoalCheck> => {
      setSyncError(null);
      try {
        const value = await work(await requireAccessToken());
        return { ok: true as const, value };
      } catch (caught) {
        const message =
          caught instanceof ApiError && caught.status !== 0
            ? caught.message
            : "That change did not go through. Try again.";
        setSyncError(message);
        return { ok: false, reason: "failed", message } as GoalCheck;
      } finally {
        invalidate("goals");
      }
    },
    [],
  );

  /** Adds a goal after checking it. A close match is only added when `force` is set. The new goal
   * becomes the active one once the API has it, so the pages switch to its journey. */
  const addGoal = useCallback(
    async (text: string, journey: JourneyKey, force = false): Promise<GoalCheck> => {
      const check = checkGoal(text, goals);
      if (!check.ok && !(check.reason === "similar" && force)) return check;
      if (!hasRoom(goals)) {
        return { ok: false, reason: "limit", message: LIMIT_MESSAGE };
      }
      if (liveMode) {
        const made = await apply((token) =>
          createGoalRow(journey, starterTitle(journey, text), token, starterIntent(journey, text)),
        );
        if (!("value" in made)) return made;
        setActiveId(made.value.id);
        return { ok: true };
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
    [goals, save, setActiveId, apply, liveMode],
  );

  const patch = useCallback(
    async (id: string, change: Partial<Goal>): Promise<GoalCheck> => {
      if (liveMode) {
        const done = await apply(async (token) => {
          if (change.text !== undefined) await renameGoalRow(id, change.text, token);
          if (change.done === true) await setGoalState(id, "done", token);
          else if (change.paused === true) await setGoalState(id, "pause", token);
          else if (change.paused === false || change.done === false) {
            await setGoalState(id, "resume", token);
          }
        });
        return "value" in done ? { ok: true } : done;
      }
      save(goals.map((g) => (g.id === id ? { ...g, ...change } : g)));
      return { ok: true };
    },
    [goals, save, liveMode, apply],
  );

  /** Removes the goal for good, with what its searches found. Finishing is the gentle way out. */
  const deleteGoal = useCallback(
    async (id: string): Promise<GoalCheck> => {
      if (liveMode) {
        const done = await apply((token) => deleteGoalRow(id, token));
        return "value" in done ? { ok: true } : done;
      }
      save(goals.filter((g) => g.id !== id));
      return { ok: true };
    },
    [goals, save, liveMode, apply],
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

  /** Gives the goal new words, and says what went wrong if the API refused. */
  const renameGoal = useCallback(
    async (id: string, text: string, force = false): Promise<GoalCheck> => {
      const check = checkGoal(text, goals, id);
      if (!check.ok && !(check.reason === "similar" && force)) return check;
      return patch(id, { text: text.trim() });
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
        void apply((token) => reorderGoals(ids, token));
        return;
      }
      const byId = new Map(goals.map((g) => [g.id, g]));
      save(ids.map((id) => byId.get(id)).filter((g): g is Goal => Boolean(g)));
    },
    [goals, save, liveMode, apply],
  );

  return {
    goals,
    active,
    /** An active goal is open. Finished and paused goals do not count. */
    hasGoal: active !== null,
    goalsLoaded: !liveMode || liveGoals.loaded,
    /** The goals could not be read; screens stop waiting for them. */
    goalsFailed: liveMode && liveGoals.failed,
    /** With no goal, the product behaves like Explore. */
    journey: (active?.journey ?? "explore") as JourneyKey,
    setActive: setActiveId,
    addGoal,
    editGoal,
    renameGoal,
    reorder,
    deleteGoal,
    pause: (id: string) => patch(id, { paused: true }),
    resume: (id: string) => withRoom(id, { paused: false }),
    finish: (id: string) => patch(id, { done: true }),
    reopen: (id: string) => withRoom(id, { done: false, paused: false }),
  };
}
