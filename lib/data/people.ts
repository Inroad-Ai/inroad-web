"use client";

import { useMemo } from "react";

import type { Person } from "@/lib/workspace/types";

import { dataSource } from "./flags";
import { enrichPerson } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { loadPeople, personFromRow } from "./live/people";
import { mockPeople } from "./mock/people";
import type { DataState } from "./types";
import { useHasJobGoal } from "./goals";
import { invalidate, useLive } from "./use-live";

/** Every person across the user's companies, ready to be read by id or company. */
export function usePeople(): DataState<Person[]> {
  const source = dataSource("people");
  const job = useHasJobGoal();
  const live = useLive(loadPeople, "people", source === "live" && job === true);
  const mock = useMemo<DataState<Person[]>>(() => ({ status: "ready", data: mockPeople() }), []);
  if (source === "mock") return mock;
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
