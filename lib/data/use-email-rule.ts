"use client";

import { useSyncExternalStore } from "react";

import { fetchConnections } from "@/lib/api-client/client";
import { readStorage, writeStorage } from "@/lib/browser-storage";

import { connectedFinders, type Lookup } from "./email-rule";
import { useLive } from "./use-live";

/** The email finders she has connected. Null until they are known; a failed
 * load also stays unknown rather than claiming nothing is connected. */
export function useEmailFinders(enabled = true): string[] | null {
  const state = useLive(
    (token, signal) => fetchConnections(token, signal),
    "connections:finders",
    enabled,
  );
  return state.status === "ready" ? connectedFinders(state.data) : null;
}

const STORE_KEY = "inroad.meet.lookups";
const listeners = new Set<() => void>();
let cache: Record<string, Lookup> | null = null;
const NONE: Record<string, Lookup> = {};

/** The API does not say a lookup was made and found nothing, so this browser
 * remembers it for the finders it was made with. */
const keyOf = (personId: string, finders: string[]) => `${personId}:${finders.join(",")}`;

function read(): Record<string, Lookup> {
  if (cache) return cache;
  try {
    cache = JSON.parse(readStorage(STORE_KEY) ?? "{}") as Record<string, Lookup>;
  } catch {
    cache = {};
  }
  return cache;
}

export function rememberLookup(personId: string, finders: string[], lookup: Lookup | null): void {
  const next = { ...read() };
  if (lookup) next[keyOf(personId, finders)] = lookup;
  else delete next[keyOf(personId, finders)];
  cache = next;
  writeStorage(STORE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

export function useLookup(personId: string, finders: string[] | null): Lookup | undefined {
  const all = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => NONE,
  );
  return finders ? all[keyOf(personId, finders)] : undefined;
}
