"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  deleteSaved,
  fetchSaved,
  putSaved,
  type ApiSavedItem,
  type ApiSavedKind,
} from "@/lib/api-client/explore";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { safeHref } from "@/lib/safe-href";

import { createSavedStore, rowId, type SavedSnapshot } from "./saved-store";

/* Saved and followed items in the account (PUT/DELETE /api/saved), so they
 * are on every device. Screens reach these through explore/hooks.ts. Every
 * button shares one copy of the list (saved-store.ts). */

export type SavedKind = "Company" | "Industry" | "Problem" | "Person" | "Finding";

export interface SavedItem {
  id: string;
  kind: SavedKind;
  label: string;
  href: string;
  /** The web page it was read on, for something research found. */
  sourceUrl?: string;
  /** Milliseconds since the epoch. */
  savedAt: number;
}

const KIND_OUT: Record<SavedKind, ApiSavedKind> = {
  Company: "company",
  Industry: "industry",
  Problem: "problem",
  Person: "person",
  Finding: "finding",
};
const KIND_IN: Partial<Record<ApiSavedKind, SavedKind>> = {
  company: "Company",
  industry: "Industry",
  problem: "Problem",
  person: "Person",
  finding: "Finding",
};

/** "problem:climate-tech:grid-storage" -> kind problem, key "climate-tech:grid-storage". */
export function apiKey(id: string): string {
  const at = id.indexOf(":");
  return (at === -1 ? id : id.slice(at + 1)).replace(/[^A-Za-z0-9._:~-]/g, "-").slice(0, 200);
}

function toItem(row: ApiSavedItem): SavedItem | null {
  const kind = KIND_IN[row.kind];
  if (!kind) return null;
  return {
    id: `${row.kind}:${row.key}`,
    kind,
    label: row.title,
    // Saved links are pages in this app; anything else goes to the Saved list.
    href: /^\/(?![/\\])/.test(row.href) ? row.href : "/saved",
    sourceUrl: safeHref(row.source_url) ?? undefined,
    savedAt: Date.parse(row.saved_at),
  };
}

const store = createSavedStore({
  list: async (signal) => fetchSaved(await requireAccessToken(), signal),
  put: async (row) => putSaved(row, await requireAccessToken()),
  remove: async (row) => deleteSaved(row, await requireAccessToken()),
});

const SERVER: SavedSnapshot = { rows: { status: "loading" }, failed: {} };

function useStore(): SavedSnapshot {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => SERVER);
}

export function useLiveSaved() {
  const { rows, failed } = useStore();
  const all = rows.status === "ready" ? rows.data : [];
  const items = all
    .filter((r) => r.relation === "saved")
    .map(toItem)
    .filter((i): i is SavedItem => i !== null);
  const refOf = (id: string, kind: SavedKind) =>
    ({ kind: KIND_OUT[kind], key: apiKey(id), relation: "saved" }) as const;

  const isSaved = (id: string) => items.some((i) => i.id === id);
  const set = useCallback(
    (item: Omit<SavedItem, "savedAt">, on: boolean) =>
      void store.write(
        {
          ...refOf(item.id, item.kind),
          title: item.label,
          href: item.href,
          source_url: item.sourceUrl ?? null,
        },
        on,
      ),
    [],
  );
  const toggle = (item: Omit<SavedItem, "savedAt">) => set(item, !isSaved(item.id));
  const remove = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item) set(item, false);
  };
  /** "save" or "remove" when the last change to this item did not go through. */
  const failedFor = (id: string, kind: SavedKind) => failed[rowId(refOf(id, kind))];

  const counts = {
    total: items.length,
    companies: items.filter((i) => i.kind === "Company").length,
    people: items.filter((i) => i.kind === "Person").length,
  };
  return {
    status: rows.status,
    message: rows.status === "error" ? rows.message : undefined,
    reload: store.refresh,
    items,
    isSaved,
    toggle,
    remove,
    failedFor,
    counts,
  };
}

/** Follows are silent: the API keeps them, nobody is told. */
export function useLiveFollows() {
  const { rows, failed } = useStore();
  const all = rows.status === "ready" ? rows.data : [];
  const follows = all.filter((r) => r.relation === "followed").map((r) => r.key);
  const keyOf = (id: string) => apiKey(`x:${id}`);

  const toggle = (
    id: string,
    name = id,
    kind: "person" | "community" = "person",
    href = "/explore",
  ) => {
    const key = keyOf(id);
    const on = !follows.includes(key);
    void store.write({ kind, key, title: name, href, relation: "followed" }, on);
  };
  return {
    status: rows.status,
    follows,
    isFollowing: (id: string) => follows.includes(keyOf(id)),
    /** "save" (follow) or "remove" (unfollow) when the last change did not go through. */
    failedFor: (id: string, kind: "person" | "community" = "person") =>
      failed[rowId({ kind, key: keyOf(id), relation: "followed" })],
    toggle,
  };
}
