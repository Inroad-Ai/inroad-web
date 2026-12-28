"use client";

import { fetchChoosing, fetchMeetGoalPeople } from "@/lib/api-client/meet-people";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { signedInId } from "@/lib/auth-native/browser";

import { join } from "./live-store";
import { peopleKey } from "./meet-people";
import { uniquePeople } from "./meet-people-view";
import { useLive } from "./use-live";

interface Menu {
  people: MeetPerson[];
  toMeet: number | null;
}

async function load(goalId: string, token: string, signal: AbortSignal): Promise<Menu> {
  // The page beside the menu asks for the same people, so it is one request for both.
  const people = join(peopleKey(goalId), signedInId(), (stop) =>
    fetchMeetGoalPeople(goalId, token, stop),
  );
  signal.addEventListener("abort", people.leave);
  const [found, choosing] = await Promise.all([
    people.answer,
    // The bar still draws with the usual five when this cannot be read.
    fetchChoosing(goalId, token, signal).catch(() => null),
  ]);
  return { people: uniquePeople(found), toMeet: choosing?.people_to_meet ?? null };
}

/** For Meet people only: mount it only where the journey is known. */
export function useMeetMenu(goalId: string): Menu | null {
  // Under the people key, so a change to a person reloads the numbers too.
  const state = useLive(
    (token, signal) => load(goalId, token, signal),
    `${peopleKey(goalId)}:menu`,
    true,
    { shared: true, kept: true },
  );
  return state.status === "ready" ? state.data : null;
}
