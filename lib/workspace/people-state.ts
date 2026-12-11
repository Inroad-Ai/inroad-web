"use client";

import { companyById } from "./fixtures";
import { useUserState } from "./store";
import type { Person } from "./types";

const NO_IDS: string[] = [];
const NO_NOTES: Record<string, string[]> = {};
const NO_LOOKUPS: Record<string, NonNullable<Person["email"]>> = {};

export const useSaved = () => useUserState<string[]>("p:saved", NO_IDS);
export const useNotRelevant = () => useUserState<string[]>("p:dismissed", NO_IDS);
export const useLater = () => useUserState<string[]>("p:later", NO_IDS);
export const useNotes = () => useUserState<Record<string, string[]>>("p:notes", NO_NOTES);
export const useLookups = () =>
  useUserState<Record<string, NonNullable<Person["email"]>>>("p:lookups", NO_LOOKUPS);

/** The mock email lookup. Run only when the user asks for it. */
export function lookupFor(person: Person): NonNullable<Person["email"]> {
  const domain = person.companyId
    ? (companyById(person.companyId)?.domain ?? `${person.companyId}.test`)
    : "inroad-helpers.test";
  const [first, ...rest] = person.name
    .toLowerCase()
    .replace(/[^a-z ]/g, "")
    .split(" ");
  const address = `${first}${rest.length ? `.${rest[rest.length - 1]}` : ""}@${domain}`;
  const score = [...person.id].reduce((n, c) => n + c.charCodeAt(0), 0) % 3;
  const trust = (["Verified", "Likely", "Unverified"] as const)[score];
  return { address, trust, provider: score === 0 ? "Prospeo" : "Hunter", readDaysAgo: 0 };
}

const WARM_RANK = { Strong: 3, Medium: 2, Weak: 1 } as const;

export function rankedWarm(person: Person) {
  return [...person.warmPaths].sort((a, b) => WARM_RANK[b.strength] - WARM_RANK[a.strength]);
}

export function bestWarm(person: Person) {
  return rankedWarm(person)[0];
}
