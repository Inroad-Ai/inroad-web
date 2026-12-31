import type { ApiRelation, ApiSavedItem, ApiSavedKind } from "@/lib/api-client/explore";

import type { DataState } from "./types";

export interface SavedRowIn {
  kind: ApiSavedKind;
  key: string;
  title: string;
  href: string;
  source_url?: string | null;
  relation: ApiRelation;
}

export type SavedRowRef = Pick<SavedRowIn, "kind" | "key" | "relation">;

export interface SavedApi {
  list: (signal: AbortSignal) => Promise<ApiSavedItem[]>;
  put: (row: SavedRowIn) => Promise<ApiSavedItem>;
  remove: (row: SavedRowRef) => Promise<void>;
}

/** "full" is a save refused because the account holds as many as it can. */
export type SaveFailure = "save" | "remove" | "full";

export interface SavedSnapshot {
  rows: DataState<ApiSavedItem[]>;
  /** Writes that did not go through, by `rowId`, so the button can say so. */
  failed: Readonly<Record<string, SaveFailure>>;
}

export interface SavedStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => SavedSnapshot;
  refresh: () => void;
  /** Applies the change on screen at once, then writes it. A failed write is undone. */
  write: (row: SavedRowIn, on: boolean) => Promise<boolean>;
}

export const rowId = (row: SavedRowRef) => `${row.relation}:${row.kind}:${row.key}`;

const LOADING: SavedSnapshot = { rows: { status: "loading" }, failed: {} };

/**
 * One copy of the saved and followed rows for every Save and Follow button on
 * the page: the list is read once while anything is subscribed, and writes
 * change that copy instead of reading it again. With no subscriber left (signed
 * out, or the dashboard closed) the copy is dropped, so the next person starts clean.
 */
export function createSavedStore(api: SavedApi): SavedStore {
  let snapshot: SavedSnapshot = LOADING;
  let controller: AbortController | null = null;
  const listeners = new Set<() => void>();
  const latest = new Map<string, number>();
  let seq = 0;

  const set = (next: SavedSnapshot) => {
    snapshot = next;
    listeners.forEach((l) => l());
  };

  const load = () => {
    controller?.abort();
    const mine = new AbortController();
    controller = mine;
    api.list(mine.signal).then(
      (data) => {
        if (!mine.signal.aborted) set({ ...snapshot, rows: { status: "ready", data } });
      },
      (caught: unknown) => {
        if (mine.signal.aborted) return;
        // Keep a list already on screen; a failed refresh should not hide it.
        if (snapshot.rows.status === "ready") return;
        const message = caught instanceof Error ? caught.message : "Something went wrong.";
        set({ ...snapshot, rows: { status: "error", message } });
      },
    );
  };

  const replace = (id: string, row: ApiSavedItem | null) => {
    if (snapshot.rows.status !== "ready") return;
    const rest = snapshot.rows.data.filter((r) => rowId(r) !== id);
    set({ ...snapshot, rows: { status: "ready", data: row ? [...rest, row] : rest } });
  };

  const setFailed = (id: string, what: SaveFailure | null) => {
    const { [id]: _, ...rest } = snapshot.failed;
    set({ ...snapshot, failed: what ? { ...rest, [id]: what } : rest });
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) load();
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          controller?.abort();
          controller = null;
          snapshot = LOADING;
          latest.clear();
        }
      };
    },
    getSnapshot: () => snapshot,
    refresh: () => {
      if (snapshot.rows.status === "error") set({ ...snapshot, rows: { status: "loading" } });
      load();
    },
    async write(row, on) {
      const id = rowId(row);
      const mine = ++seq;
      latest.set(id, mine);
      const before =
        snapshot.rows.status === "ready"
          ? (snapshot.rows.data.find((r) => rowId(r) === id) ?? null)
          : undefined;
      if (snapshot.failed[id]) setFailed(id, null);
      replace(id, on ? { ...row, saved_at: new Date().toISOString() } : null);
      try {
        if (on) {
          const stored = await api.put(row);
          if (latest.get(id) === mine) replace(id, stored);
        } else {
          await api.remove(row);
        }
        if (before === undefined) load();
        return true;
      } catch (caught) {
        // A newer click on the same item owns what is on screen now.
        if (latest.get(id) !== mine) return false;
        if (before !== undefined) replace(id, before);
        const full = (caught as { code?: unknown } | null)?.code === "saved_limit";
        setFailed(id, full ? "full" : on ? "save" : "remove");
        return false;
      }
    },
  };
}
