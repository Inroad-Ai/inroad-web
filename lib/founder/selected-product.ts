"use client";

import { useSyncExternalStore } from "react";

// Kept per founder goal across page loads, like the selected goal.
const stored = (goalId: string) => `inroad:selected-product:${goalId}`;
const listeners = new Set<() => void>();

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function chosenProduct(goalId: string | null): string | null {
  return goalId ? (store()?.getItem(stored(goalId)) ?? null) : null;
}

export function chooseProduct(goalId: string, productId: string): void {
  store()?.setItem(stored(goalId), productId);
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** The product the founder picked for this goal, or null before any pick. */
export function useChosenProduct(goalId: string | null): string | null {
  return useSyncExternalStore(
    subscribe,
    () => chosenProduct(goalId),
    () => null,
  );
}
