"use client";

import { useCallback, useState } from "react";

import {
  deleteSaved,
  fetchSaved,
  putSaved,
  type ApiSavedItem,
  type ApiSavedKind,
} from "@/lib/api-client/explore";
import { requireAccessToken } from "@/lib/auth-native/browser";
import type { SavedItem, SavedKind } from "@/lib/workspace/explore-state";

import { dataSource } from "./flags";
import { invalidate, useLive } from "./use-live";

/* Saved and followed items in the account (PUT/DELETE /api/saved), so they
 * are on every device. Screens keep using explore/hooks.ts; it calls these
 * only when Explore's data is live. */

const KEY = "saved:items";
const KIND_OUT: Record<SavedKind, ApiSavedKind> = {
  Company: "company",
  Industry: "industry",
  Problem: "problem",
  Person: "person",
};
const KIND_IN: Partial<Record<ApiSavedKind, SavedKind>> = {
  company: "Company",
  industry: "Industry",
  problem: "Problem",
  person: "Person",
};

/** "problem:climate-tech:grid-storage" -> kind problem, key "climate-tech:grid-storage". */
function apiKey(id: string): string {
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
    href: row.href,
    savedAt: Date.parse(row.saved_at),
  };
}

export function liveSavedEnabled(): boolean {
  return dataSource("explore") === "live";
}

function useRows() {
  return useLive((token, signal) => fetchSaved(token, signal), KEY, liveSavedEnabled());
}

async function write(run: (token: string) => Promise<unknown>): Promise<void> {
  await run(await requireAccessToken());
  invalidate(KEY);
}

export function useLiveSaved() {
  const rows = useRows();
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const all = rows.status === "ready" ? rows.data : [];
  const stored = all
    .filter((r) => r.relation === "saved")
    .map(toItem)
    .filter((i): i is SavedItem => i !== null);
  const isSaved = useCallback(
    (id: string) => pending[id] ?? stored.some((i) => i.id === id),
    [pending, stored],
  );

  const set = useCallback(async (item: Omit<SavedItem, "savedAt">, on: boolean) => {
    setPending((p) => ({ ...p, [item.id]: on }));
    const kind = KIND_OUT[item.kind];
    const key = apiKey(item.id);
    try {
      await write((token) =>
        on
          ? putSaved({ kind, key, title: item.label, href: item.href, relation: "saved" }, token)
          : deleteSaved({ kind, key, relation: "saved" }, token),
      );
    } finally {
      setPending(({ [item.id]: _, ...rest }) => rest);
    }
  }, []);

  const toggle = useCallback(
    (item: Omit<SavedItem, "savedAt">) => void set(item, !isSaved(item.id)),
    [set, isSaved],
  );
  const remove = useCallback(
    (id: string) => {
      const item = stored.find((i) => i.id === id);
      if (item) void set(item, false);
    },
    [set, stored],
  );

  // A pending unsave hides the row at once; the list reloads after the write.
  const items = stored.filter((i) => pending[i.id] !== false);
  const counts = {
    total: items.length,
    companies: items.filter((i) => i.kind === "Company").length,
    people: items.filter((i) => i.kind === "Person").length,
  };
  return { items, isSaved, toggle, remove, counts };
}

/** Follows are silent: the API keeps them, nobody is told. */
export function useLiveFollows() {
  const rows = useRows();
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const all = rows.status === "ready" ? rows.data : [];
  const stored = all.filter((r) => r.relation === "followed").map((r) => r.key);
  const follows = [
    ...stored.filter((k) => pending[k] !== false),
    ...Object.keys(pending).filter((k) => pending[k] && !stored.includes(k)),
  ];

  const toggle = (
    id: string,
    name = id,
    kind: "person" | "community" = "person",
    href = "/explore",
  ) => {
    const key = apiKey(`x:${id}`);
    const on = !follows.includes(key);
    setPending((p) => ({ ...p, [key]: on }));
    void write((token) =>
      on
        ? putSaved({ kind, key, title: name, href, relation: "followed" }, token)
        : deleteSaved({ kind, key, relation: "followed" }, token),
    ).finally(() => setPending(({ [key]: _, ...rest }) => rest));
  };
  return {
    follows,
    isFollowing: (id: string) => follows.includes(apiKey(`x:${id}`)),
    toggle,
  };
}
