"use client";

import { useEffect, useRef } from "react";

import { ApiError, saveGoalIntent } from "@/lib/api-client/client";
import {
  AS_WIDE_AS_IT_GETS,
  fetchLatestMeetPeopleSearch,
  fetchMeetGoalPeople,
  startMeetPeopleSearch,
  type MeetGoalPeople,
  type MeetPeopleRun,
} from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { isRunning, type MeetIntent } from "./meet-people-view";
import type { DataState } from "./types";
import { invalidate, useLive } from "./use-live";

const POLL_MS = 2500;
/** Lost polls in a row a running search survives before it shows an error. */
const MAX_LOST_POLLS = 4;

type Reloadable<T> = DataState<T> & { reload: () => void };

const key = (goalId: string) => `meet-people:${goalId}`;
const peopleKey = (goalId: string) => `meet-people:${goalId}:people`;

/** The goal's newest people search, followed until it ends. Null data means
 * none was started yet. */
export function useMeetPeopleSearch(goalId: string | undefined): Reloadable<MeetPeopleRun | null> {
  const running = useRef<MeetPeopleRun | null>(null);
  const lost = useRef(0);

  const live = useLive<MeetPeopleRun | null>(
    async (token, signal) => {
      try {
        const run = await fetchLatestMeetPeopleSearch(goalId as string, token, signal);
        // A search that just ended changes the goal's lists too.
        if (running.current && !isRunning(run)) invalidate(peopleKey(goalId as string));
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

/** Every person the goal's searches found: the newest search, earlier ones,
 * and the people the user already acts on. */
export function useMeetGoalPeople(goalId: string | undefined): Reloadable<MeetGoalPeople> {
  return useLive<MeetGoalPeople>(
    (token, signal) => fetchMeetGoalPeople(goalId as string, token, signal),
    peopleKey(goalId ?? ""),
    Boolean(goalId),
  );
}

export async function startMeetSearch(goalId: string): Promise<void> {
  await startMeetPeopleSearch(goalId, await requireAccessToken());
  invalidate(key(goalId));
  invalidate("goals");
}

/** The search as wide as it gets: the API's own words. */
export class SearchAsWideAsItGets extends Error {}

/** Goes on past the rounds the last search used. */
export async function findMore(goalId: string): Promise<void> {
  try {
    await startMeetPeopleSearch(goalId, await requireAccessToken(), { findMore: true });
  } catch (caught) {
    if (caught instanceof ApiError && caught.code === AS_WIDE_AS_IT_GETS) {
      throw new SearchAsWideAsItGets(caught.message);
    }
    throw caught;
  }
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
