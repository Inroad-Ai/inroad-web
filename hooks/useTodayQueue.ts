"use client";

import { useCallback, useState } from "react";

import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  fetchTodayQueue,
  finishTodayItem,
  snoozeTodayItem,
  undoTodayItem,
  type TodayItem,
  type TodayQueue,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

export const SNOOZE_DAYS = 3;

export type TodayChange = "snoozed" | "done";

export interface TodayUndo {
  item: TodayItem;
  index: number;
  change: TodayChange;
}

interface UseTodayQueueResult {
  items: TodayItem[];
  snoozed: number;
  loading: boolean;
  error: string | null;
  actionError: string | null;
  /** The last snooze or done, until it is undone or another action replaces it. */
  undo: TodayUndo | null;
  change: (item: TodayItem, change: TodayChange) => Promise<void>;
  undoLast: () => Promise<void>;
}

/** The item leaves the list at once and comes back if the request fails. */
export function useTodayQueue(): UseTodayQueueResult {
  const {
    data: queue,
    setData: setQueue,
    loading,
    error,
  } = useAsyncResource<TodayQueue | null>(
    null,
    (token, signal) => fetchTodayQueue(token, signal),
    [],
    "Could not load your Today list.",
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [undo, setUndo] = useState<TodayUndo | null>(null);

  const restore = useCallback(
    (item: TodayItem, index: number, wasSnoozed: boolean) =>
      setQueue((current) => {
        if (!current) return current;
        const items = [...current.items];
        items.splice(Math.min(index, items.length), 0, item);
        return { items, snoozed: current.snoozed + (wasSnoozed ? 1 : 0) };
      }),
    [setQueue],
  );

  const change = useCallback(
    async (item: TodayItem, kind: TodayChange) => {
      if (!queue) return;
      const index = queue.items.findIndex((candidate) => candidate.id === item.id);
      if (index < 0) return;
      setActionError(null);
      setQueue({
        items: queue.items.filter((candidate) => candidate.id !== item.id),
        snoozed: queue.snoozed + (kind === "snoozed" ? 1 : 0),
      });
      try {
        const token = await requireAccessToken();
        if (kind === "snoozed") {
          await snoozeTodayItem(item.kind, item.company_id, SNOOZE_DAYS, token);
        } else {
          await finishTodayItem(item.kind, item.company_id, token);
        }
        setUndo({ item, index, change: kind });
      } catch (caught) {
        setQueue(queue);
        setActionError(caught instanceof Error ? caught.message : "That did not save.");
      }
    },
    [queue, setQueue],
  );

  const undoLast = useCallback(async () => {
    if (!undo) return;
    setActionError(null);
    const { item, index, change: kind } = undo;
    setUndo(null);
    restore(item, index, false);
    if (kind === "snoozed") {
      setQueue((current) =>
        current ? { ...current, snoozed: Math.max(0, current.snoozed - 1) } : current,
      );
    }
    try {
      await undoTodayItem(item.kind, item.company_id, await requireAccessToken());
    } catch (caught) {
      setQueue((current) =>
        current
          ? { ...current, items: current.items.filter((candidate) => candidate.id !== item.id) }
          : current,
      );
      setActionError(caught instanceof Error ? caught.message : "Could not undo that.");
    }
  }, [undo, restore, setQueue]);

  return {
    items: queue?.items ?? [],
    snoozed: queue?.snoozed ?? 0,
    loading,
    error,
    actionError,
    undo,
    change,
    undoLast,
  };
}
