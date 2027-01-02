"use client";

import { useEffect, useRef, useState } from "react";

import type { WorkItem } from "@/lib/api-client/client";
import { useGoalWork } from "@/lib/data/work";

/** How many ribbons stack on screen at once. Older ones fall off as new ones arrive. */
const MAX_EVENTS = 3;

/** How many ids we remember per tab, so older runs do not reappear when `finished` still lists them. */
const MAX_SEEN = 50;

function storageKey(goalId: string): string {
  return `finish-seen:${goalId}`;
}

function readSeen(goalId: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.sessionStorage.getItem(storageKey(goalId));
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

function writeSeen(goalId: string, ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    const arr = Array.from(ids).slice(-MAX_SEEN);
    window.sessionStorage.setItem(storageKey(goalId), JSON.stringify(arr));
  } catch {
    // Session storage can be blocked; losing the seen set just means a reload replays
    // recently-finished items once, which is not worth crashing the page over.
  }
}

/** A finished work item the page has not yet surfaced, newest first. */
export interface FinishEvent {
  key: string;
  item: WorkItem;
}

export interface FinishFeed {
  events: FinishEvent[];
  dismiss: (key: string) => void;
}

/**
 * Watches a goal's running work and emits one event each time an item finishes. The initial batch
 * of already-finished items is swallowed so history does not burst onto the page at mount time.
 */
export function useFinishedFeed(goalId: string | undefined): FinishFeed {
  const work = useGoalWork(goalId);
  const seen = useRef<Set<string> | null>(null);
  const initialized = useRef(false);
  const [events, setEvents] = useState<FinishEvent[]>([]);

  // New goal: reset both refs so the next ready payload seeds a fresh seen set.
  useEffect(() => {
    seen.current = null;
    initialized.current = false;
    setEvents([]);
  }, [goalId]);

  useEffect(() => {
    if (!goalId || work.status !== "ready") return;
    if (!seen.current) seen.current = readSeen(goalId);
    const ids = seen.current;

    if (!initialized.current) {
      // First payload: mark everything already finished as seen without surfacing it.
      for (const item of work.data.finished) ids.add(item.id);
      writeSeen(goalId, ids);
      initialized.current = true;
      return;
    }

    const fresh: FinishEvent[] = [];
    for (const item of work.data.finished) {
      if (ids.has(item.id)) continue;
      ids.add(item.id);
      fresh.push({ key: item.id, item });
    }
    if (fresh.length === 0) return;
    writeSeen(goalId, ids);
    // Newest first, and never more than MAX_EVENTS stacked.
    setEvents((prev) => [...fresh.reverse(), ...prev].slice(0, MAX_EVENTS));
  }, [goalId, work]);

  return {
    events,
    dismiss: (key) => setEvents((prev) => prev.filter((event) => event.key !== key)),
  };
}
