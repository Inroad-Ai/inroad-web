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
import { useLiveGoals, useLiveUser } from "@/lib/data/goals";
import { invalidate } from "@/lib/data/use-live";

import {
  activeGoals,
  checkGoal,
  hasRoom,
  LIMIT_MESSAGE,
  starterIntent,
  type StarterDetails,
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

const NO_ACTIVE: string | null = null;

const subscribeNever = () => () => {};

/**
 * The signed-in user. The server and the first client render see no one, so
 * hydration matches; the name follows once it has loaded.
 */
export function useCurrentUser(): {
  id: string;
  email: string;
  firstName: string;
  fullName: string;
} {
  const id = useSyncExternalStore(subscribeNever, currentUserId, () => "anon");
  const live = useLiveUser();
  const first = live ? live.firstName || live.email.split("@")[0] : "";
  const fullName = live ? `${first} ${live.lastName}`.trim() : "";
  return { id, email: live?.email ?? "", firstName: first, fullName };
}

/** The user's goals and the ways to change them. */
export function useGoals() {
  const [activeId, setActiveId] = useUserState<string | null>("activeGoal", NO_ACTIVE);
  const liveGoals = useLiveGoals();
  const goals = liveGoals.goals;

  const active =
    goals.find((g) => g.id === activeId && statusOf(g) === "active") ??
    activeGoals(goals)[0] ??
    null;

  // Goal-scoped API routes act on the selected goal; everything live reloads when it changes.
  const activeGoalId = active?.id ?? null;
  useEffect(() => {
    const before = selectedGoal();
    setSelectedGoal(activeGoalId);
    if (selectedGoal() !== before) invalidate("");
  }, [activeGoalId]);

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
   * becomes the active one once the API has it, so the pages switch to its journey. `open: false`
   * leaves that to the caller, who has more to set up before anyone sees it. */
  const addGoal = useCallback(
    async (
      text: string,
      journey: JourneyKey,
      force = false,
      details: StarterDetails = {},
      open = true,
    ): Promise<GoalCheck> => {
      const check = checkGoal(text, goals);
      if (!check.ok && !(check.reason === "similar" && force)) return check;
      if (!hasRoom(goals)) {
        return { ok: false, reason: "limit", message: LIMIT_MESSAGE };
      }
      const made = await apply((token) =>
        createGoalRow(
          journey,
          starterTitle(journey, text),
          token,
          starterIntent(journey, text, details),
        ),
      );
      if (!("value" in made)) return made;
      if (open) setActiveId(made.value.id);
      return { ok: true, goalId: made.value.id };
    },
    [goals, setActiveId, apply],
  );

  const patch = useCallback(
    async (id: string, change: Partial<Goal>): Promise<GoalCheck> => {
      const done = await apply(async (token) => {
        if (change.text !== undefined) await renameGoalRow(id, change.text, token);
        if (change.done === true) await setGoalState(id, "done", token);
        else if (change.paused === true) await setGoalState(id, "pause", token);
        else if (change.paused === false || change.done === false) {
          await setGoalState(id, "resume", token);
        }
      });
      return "value" in done ? { ok: true } : done;
    },
    [apply],
  );

  /** Removes the goal for good, with what its searches found. Finishing is the gentle way out. */
  const deleteGoal = useCallback(
    async (id: string): Promise<GoalCheck> => {
      const done = await apply((token) => deleteGoalRow(id, token));
      return "value" in done ? { ok: true } : done;
    },
    [apply],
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
      void apply((token) => reorderGoals(ids, token));
    },
    [apply],
  );

  return {
    goals,
    active,
    /** An active goal is open. Finished and paused goals do not count. */
    hasGoal: active !== null,
    goalsLoaded: liveGoals.loaded,
    /** The goals could not be read; screens stop waiting for them. */
    goalsFailed: liveGoals.failed,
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
