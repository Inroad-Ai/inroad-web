import type { z } from "zod";

import { clearStorage, readStorage, writeStorage } from "@/lib/browser-storage";

export interface LedgerStore<T> {
  get: () => T;
  getInitial: () => T;
  set: (next: T | ((current: T) => T)) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
}

const PREFIX = "ledger-preview:";
const resets = new Set<() => void>();

/** A small store. With a schema it is kept in the browser and checked when read back. */
export function createStore<T>(
  initial: T,
  saved?: { key: string; schema: z.ZodType<T> },
): LedgerStore<T> {
  let value = initial;
  let loaded = !saved;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  const load = () => {
    loaded = true;
    if (!saved || typeof window === "undefined") return;
    const raw = readStorage(PREFIX + saved.key);
    if (raw === null) {
      value = initial;
      return;
    }
    try {
      const parsed = saved.schema.safeParse(JSON.parse(raw));
      value = parsed.success ? parsed.data : initial;
    } catch {
      value = initial;
    }
  };

  const get = () => {
    if (!loaded) load();
    return value;
  };

  const set: LedgerStore<T>["set"] = (next) => {
    const current = get();
    const changed = typeof next === "function" ? (next as (current: T) => T)(current) : next;
    if (Object.is(changed, current)) return;
    value = changed;
    if (saved) writeStorage(PREFIX + saved.key, JSON.stringify(changed));
    notify();
  };

  const onStorage = (event: StorageEvent) => {
    if (!saved || (event.key !== PREFIX + saved.key && event.key !== null)) return;
    load();
    notify();
  };

  const store: LedgerStore<T> = {
    get,
    getInitial: () => initial,
    set,
    reset: () => set(initial),
    subscribe: (listener) => {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
  };
  if (saved) resets.add(store.reset);
  return store;
}

/** Puts every saved part of the preview back to the way it ships. */
export function resetLedgerPreview(): void {
  resets.forEach((reset) => reset());
  clearStorage(PREFIX);
}
