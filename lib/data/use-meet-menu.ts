"use client";

import type { CallChoosing } from "@/lib/api-client/meet-calls-pending";
import { fetchChoosing, fetchMeetGoalPeople } from "@/lib/api-client/meet-people";
import type { MeetPerson } from "@/lib/api-client/meet-people";

import { uniquePeople } from "./meet-people-view";
import { useLive } from "./use-live";

interface Menu {
  people: MeetPerson[];
  toMeet: number | null;
}

// The menu has several readers that load in the same moment: they share one request.
const SHARE_MS = 200;
const recent = new Map<string, { at: number; value: Promise<Menu> }>();

function load(goalId: string, token: string): Promise<Menu> {
  const last = recent.get(goalId);
  if (last && Date.now() - last.at < SHARE_MS) return last.value;
  const value = Promise.all([
    fetchMeetGoalPeople(goalId, token),
    // The bar still draws with the usual five when this cannot be read.
    fetchChoosing(goalId, token).catch(() => null),
  ]).then(([people, choosing]) => ({
    people: uniquePeople(people),
    toMeet: (choosing as CallChoosing | null)?.people_to_meet ?? null,
  }));
  recent.set(goalId, { at: Date.now(), value });
  return value;
}

/** For Meet people only: mount it only where the journey is known. */
export function useMeetMenu(goalId: string): Menu | null {
  // Under the people key, so a change to a person reloads the numbers too.
  const state = useLive((token) => load(goalId, token), `meet-people:${goalId}:people:menu`);
  return state.status === "ready" ? state.data : null;
}
