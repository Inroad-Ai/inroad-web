"use client";

import { useCallback, useEffect } from "react";

import {
  FOLLOWS_KEY,
  LAST_KEY,
  NO_FOLLOWS,
  NO_LAST,
  NO_SAVED,
  SAVED_KEY,
  type LastVisited,
  type SavedItem,
} from "@/lib/workspace/explore-state";
import { liveSavedEnabled, useLiveFollows, useLiveSaved } from "@/lib/data/saved";
import { readUser, useUserState, writeUser } from "@/lib/workspace/store";

export type SaveInput = Omit<SavedItem, "savedAt">;

/** What the user saved while exploring. Feeds /saved and the Home side panel. */
export function useSaved() {
  const live = useLiveSaved();
  const local = useLocalSaved();
  return liveSavedEnabled() ? live : local;
}

function useLocalSaved() {
  const [items, setItems] = useUserState<SavedItem[]>(SAVED_KEY, NO_SAVED);

  const isSaved = useCallback((id: string) => items.some((i) => i.id === id), [items]);

  const toggle = useCallback(
    (item: SaveInput) =>
      setItems((prev) =>
        prev.some((i) => i.id === item.id)
          ? prev.filter((i) => i.id !== item.id)
          : [...prev, { ...item, savedAt: Date.now() }],
      ),
    [setItems],
  );

  const remove = useCallback(
    (id: string) => setItems((prev) => prev.filter((i) => i.id !== id)),
    [setItems],
  );

  const counts = {
    total: items.length,
    companies: items.filter((i) => i.kind === "Company").length,
    people: items.filter((i) => i.kind === "Person").length,
  };

  return { items, isSaved, toggle, remove, counts };
}

/** People and communities the user follows. The other side is never told. */
export function useFollows() {
  const live = useLiveFollows();
  const local = useLocalFollows();
  return liveSavedEnabled() ? live : local;
}

function useLocalFollows() {
  const [follows, setFollows] = useUserState<string[]>(FOLLOWS_KEY, NO_FOLLOWS);
  const toggle = useCallback(
    // The live hook also takes the name, kind and page; browser storage keeps only the id.
    (id: string, ..._rest: unknown[]) =>
      setFollows((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])),
    [setFollows],
  );
  return { follows, isFollowing: (id: string) => follows.includes(id), toggle };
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
