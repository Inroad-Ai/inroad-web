"use client";

import { useEffect, useRef } from "react";

import {
  ApiError,
  fetchGoalRow,
  fetchLatestCustomerSearch,
  fetchLatestProductRead,
  saveGoalIntent,
  startCustomerSearch,
  startProductRead,
  type FounderRun,
  type ProductReadRun,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { intentOf, type FounderIntent } from "@/lib/founder/product";

import type { DataState } from "./types";
import { invalidate, useLive } from "./use-live";

const POLL_MS = 4000;
/** Lost connections in a row before a running search is shown as an error. */
const MAX_FAILED_POLLS = 5;

type Reloadable<T> = DataState<T> & { reload: () => void };

const isRunning = (run: { status: string } | null) =>
  run?.status === "pending" || run?.status === "running";

export function useFounderProduct(goalId: string): Reloadable<FounderIntent> {
  return useLive(
    async (token, signal) => intentOf((await fetchGoalRow(goalId, token, signal)).intent),
    `founder-product:${goalId}`,
  );
}

export async function saveFounderProduct(
  goalId: string,
  intent: FounderIntent,
): Promise<FounderIntent> {
  const goal = await saveGoalIntent(goalId, { ...intent }, await requireAccessToken());
  invalidate(`founder-product:${goalId}`);
  return intentOf(goal.intent);
}

export async function startFounderSearch(goalId: string): Promise<void> {
  await startCustomerSearch(goalId, await requireAccessToken());
  invalidate(`founder-search:${goalId}`);
}

/** The goal's newest search, followed until it ends. Null data means none was started yet. */
export function useFounderSearch(goalId: string): Reloadable<FounderRun | null> {
  const running = useRef<FounderRun | null>(null);
  const failedPolls = useRef(0);

  const live = useLive<FounderRun | null>(async (token, signal) => {
    try {
      const run = await fetchLatestCustomerSearch(goalId, token, signal);
      running.current = isRunning(run) ? run : null;
      failedPolls.current = 0;
      return run;
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) return null;
      // A short network problem must not look like a search that failed.
      failedPolls.current += 1;
      if (running.current && failedPolls.current < MAX_FAILED_POLLS) return { ...running.current };
      throw caught;
    }
  }, `founder-search:${goalId}`);

  const run = live.status === "ready" ? live.data : null;
  const { reload } = live;
  useEffect(() => {
    if (!isRunning(run)) return;
    const timer = setTimeout(reload, POLL_MS);
    return () => clearTimeout(timer);
  }, [run, reload]);

  return live;
}

export async function startReadMySite(goalId: string, website: string): Promise<void> {
  await startProductRead(goalId, website, await requireAccessToken());
  invalidate(`founder-read:${goalId}`);
}

/** The goal's newest read of the founder's site, followed until it ends. Null: none yet. */
export function useProductRead(goalId: string): Reloadable<ProductReadRun | null> {
  const live = useLive<ProductReadRun | null>(async (token, signal) => {
    try {
      return await fetchLatestProductRead(goalId, token, signal);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) return null;
      throw caught;
    }
  }, `founder-read:${goalId}`);

  const read = live.status === "ready" ? live.data : null;
  const { reload } = live;
  useEffect(() => {
    if (!isRunning(read)) return;
    const timer = setTimeout(reload, POLL_MS);
    return () => clearTimeout(timer);
  }, [read, reload]);

  return live;
}
