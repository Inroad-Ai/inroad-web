"use client";

import { useEffect, useRef } from "react";

import { ApiError, saveGoalIntent } from "@/lib/api-client/client";
import {
  fetchLatestMeetPeopleSearch,
  startMeetPeopleSearch,
  type MeetPeopleRun,
} from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { isRunning, type MeetIntent } from "./meet-people-view";
import type { DataState } from "./types";
import { invalidate, useLive } from "./use-live";

const POLL_MS = 4000;
/** Lost polls in a row a running search survives before it shows an error. */
const MAX_LOST_POLLS = 4;

type Reloadable<T> = DataState<T> & { reload: () => void };

const key = (goalId: string) => `meet-people:${goalId}`;

/** The goal's newest people search, followed until it ends. Null data means
 * none was started yet. */
export function useMeetPeopleSearch(goalId: string | undefined): Reloadable<MeetPeopleRun | null> {
  const running = useRef<MeetPeopleRun | null>(null);
  const lost = useRef(0);

  const live = useLive<MeetPeopleRun | null>(
    async (token, signal) => {
      try {
        const run = await fetchLatestMeetPeopleSearch(goalId as string, token, signal);
        running.current = isRunning(run) ? run : null;
        lost.current = 0;
        return run;
      } catch (caught) {
        if (
          caught instanceof ApiError &&
          caught.status === 404 &&
          caught.code !== "goal_not_found"
        ) {
          return null;
        }
        // A short network problem must not look like a search that failed.
        lost.current += 1;
        if (running.current && lost.current <= MAX_LOST_POLLS) return { ...running.current };
        throw caught;
      }
    },
    key(goalId ?? ""),
    Boolean(goalId),
  );

  const run = live.status === "ready" ? live.data : null;
  const { reload } = live;
  useEffect(() => {
    if (!isRunning(run)) return;
    const timer = setTimeout(reload, POLL_MS);
    return () => clearTimeout(timer);
  }, [run, reload]);

  return live;
}

export async function startMeetSearch(goalId: string): Promise<void> {
  await startMeetPeopleSearch(goalId, await requireAccessToken());
  invalidate(key(goalId));
  invalidate("goals");
}

/** Saves the changed goal, then searches again with it. */
export async function searchAgainWith(goalId: string, intent: MeetIntent): Promise<void> {
  const token = await requireAccessToken();
  await saveGoalIntent(goalId, { ...intent }, token);
  await startMeetPeopleSearch(goalId, token);
  invalidate(key(goalId));
  invalidate("goals");
}
