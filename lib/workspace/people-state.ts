"use client";

import { useUserState } from "./store";
import type { Person } from "./types";

const NO_IDS: string[] = [];
const NO_NOTES: Record<string, string[]> = {};

export const useSaved = () => useUserState<string[]>("p:saved", NO_IDS);
export const useNotRelevant = () => useUserState<string[]>("p:dismissed", NO_IDS);
export const useNotes = () => useUserState<Record<string, string[]>>("p:notes", NO_NOTES);
const WARM_RANK = { Strong: 3, Medium: 2, Weak: 1 } as const;

export function rankedWarm(person: Person) {
  return [...person.warmPaths].sort((a, b) => WARM_RANK[b.strength] - WARM_RANK[a.strength]);
}

export function bestWarm(person: Person) {
  return rankedWarm(person)[0];
}
