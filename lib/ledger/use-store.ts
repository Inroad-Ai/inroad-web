"use client";

import { useSyncExternalStore } from "react";

import type { LedgerStore } from "./create-store";

export function useStore<T>(store: LedgerStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getInitial);
}
