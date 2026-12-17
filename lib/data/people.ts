"use client";

import { useMemo } from "react";

import type { MeetPerson } from "@/lib/api-client/meet-people";
import { useGoals } from "@/lib/workspace/goals";
import type { Person } from "@/lib/workspace/types";

import { dataSource } from "./flags";
import { enrichPerson } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { loadPeople, personFromRow } from "./live/people";
import { mockPeople } from "./mock/people";
import type { DataState } from "./types";
import { useHasJobGoal } from "./goals";
import { useMeetGoalPeople } from "./meet-people";
import { uniquePeople } from "./meet-people-view";
import { invalidate, useLive } from "./use-live";

const TRUST: Record<string, NonNullable<Person["email"]>["trust"]> = {
  published: "Verified",
  verified: "Verified",
  accept_all: "Likely",
};

/** A person a meet people search found, in the shape Messages and the writing
 * page read. A bounced address is never offered again. */
export function personFromMeet(person: MeetPerson): Person {
  const status = person.email_status ?? "unknown";
  const source = person.sources?.[0];
  return {
    id: person.id,
    name: person.name,
    headline: [person.title, person.org].filter(Boolean).join(", "),
    kind: "Peer",
    companyName: person.org ?? undefined,
    city: person.place ?? undefined,
    why: person.why
      ? [
          {
            text: person.why,
            source: "inferred",
            ...(source?.url ? { sourceUrl: source.url } : {}),
          },
        ]
      : [],
    talksAbout: [],
    warmPaths: [],
    ...(person.email && status !== "bounced"
      ? {
          email: {
            address: person.email,
            trust: TRUST[status] ?? "Unverified",
            provider: person.email_provider ?? "Published page",
            readDaysAgo: 0,
          },
        }
      : {}),
  };
}

/** Every person across the user's companies, or the people a meet people goal
 * found, ready to be read by id. */
export function usePeople(): DataState<Person[]> {
  const source = dataSource("people");
  const job = useHasJobGoal();
  const { active } = useGoals();
  const meetGoal =
    dataSource("meetPeople") === "live" && active?.journey === "meet_people"
      ? active.id
      : undefined;
  const meet = useMeetGoalPeople(meetGoal);
  const meetPeople = useMemo<DataState<Person[]>>(
    () =>
      meet.status === "ready"
        ? { status: "ready", data: uniquePeople(meet.data).map(personFromMeet) }
        : meet.status === "error"
          ? { status: "error", message: meet.message }
          : { status: "loading" },
    [meet],
  );
  const live = useLive(loadPeople, "people", source === "live" && job === true && !meetGoal);
  const mock = useMemo<DataState<Person[]>>(() => ({ status: "ready", data: mockPeople() }), []);
  if (source === "mock") return mock;
  if (meetGoal) return meetPeople;
  if (job === false) return { status: "ready", data: [] };
  return live.status === "ready" || live.status === "error" ? live : { status: "loading" };
}

/** Asks the user's own connected email finder for one person's address. Null
 * when nothing connected had one; the people list reloads either way. */
export async function lookupEmail(personId: string): Promise<Person["email"] | null> {
  const row = await enrichPerson(personId, await requireAccessToken());
  invalidate("people");
  return personFromRow(row).email ?? null;
}

export function usePerson(id: string): Person | undefined {
  const state = usePeople();
  return state.status === "ready" ? state.data.find((p) => p.id === id) : undefined;
}
