"use client";

import { useState } from "react";

import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  fetchSearchAlerts,
  fetchSearchSettings,
  saveSearchSettings,
  searchLike,
  stopSearch,
  type SearchAlert,
  type SearchSettings,
  type SearchSettingsChange,
} from "@/lib/founder/search-controls-api";
import { stoppingRun } from "@/lib/work/stopped";

import type { ProductRef } from "./founder";
import { invalidate, useLive } from "./use-live";

const settingsKey = (productId: string) => `founder-search-settings:${productId}`;

export function useSearchSettings(target: ProductRef) {
  return useLive<SearchSettings>(
    (token, signal) => fetchSearchSettings(target.goalId, target.productId, token, signal),
    settingsKey(target.productId),
  );
}

export function useSearchAlerts(goalId: string) {
  return useLive<SearchAlert[]>(
    (token, signal) => fetchSearchAlerts(goalId, token, signal),
    `founder-search-alerts:${goalId}`,
  );
}

export async function changeSearchSettings(
  target: ProductRef,
  change: SearchSettingsChange,
): Promise<void> {
  await saveSearchSettings(target.goalId, target.productId, change, await requireAccessToken());
  invalidate(settingsKey(target.productId));
}

export async function stopFounderSearch(target: ProductRef, runId: string): Promise<void> {
  const token = await requireAccessToken();
  await stoppingRun(runId, () => stopSearch(target.goalId, target.productId, runId, token));
  invalidate(`founder-search:${target.productId}`);
}

export async function searchForLike(target: ProductRef, company: string): Promise<void> {
  await searchLike(target.goalId, target.productId, company, await requireAccessToken());
  invalidate(`founder-search:${target.productId}`);
}

/** Runs one of the actions above, keeping its busy state and its error in words. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not work. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { run, busy, error };
}
