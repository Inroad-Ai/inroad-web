"use client";

import { useEffect } from "react";

import { useLiveFollows, useLiveSaved } from "@/lib/data/saved";
import { readUser, useUserState, writeUser } from "@/lib/workspace/store";

export type SavedKind = "Company" | "Industry" | "Problem" | "Person";

export interface SavedItem {
  id: string;
  kind: SavedKind;
  label: string;
  href: string;
  /** Milliseconds since the epoch. */
  savedAt: number;
}

export interface LastVisited {
  href: string;
  label: string;
}

export type SaveInput = Omit<SavedItem, "savedAt">;

const LAST_KEY = "ex:last";
const NO_LAST: LastVisited | null = null;

/** What the user saved while exploring, kept in the account. Feeds /saved and the Home side panel. */
export function useSaved() {
  return useLiveSaved();
}

/** People and communities the user follows. The other side is never told. */
export function useFollows() {
  return useLiveFollows();
}

/** Remembers the last explore page for "Continue where you left off". */
export function useRememberVisit(entry: LastVisited | null) {
  const href = entry?.href;
  const label = entry?.label;
  useEffect(() => {
    if (!href || !label) return;
    const current = readUser<LastVisited | null>(LAST_KEY, NO_LAST);
    if (current?.href !== href) writeUser<LastVisited | null>(LAST_KEY, { href, label });
  }, [href, label]);
}

export function useLastVisited() {
  const [last, setLast] = useUserState<LastVisited | null>(LAST_KEY, NO_LAST);
  return { last, forget: () => setLast(null) };
}
