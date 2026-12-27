import { describe, expect, it, vi } from "vitest";

import type { ApiSavedItem } from "@/lib/api-client/explore";

import { createSavedStore, rowId, type SavedApi, type SavedRowIn } from "./saved-store";

const row = (key: string, relation: "saved" | "followed" = "saved"): ApiSavedItem => ({
  kind: "company",
  key,
  title: key,
  href: `/companies/${key}`,
  relation,
  saved_at: "2026-12-20T00:00:00Z",
});

const input = (key: string): SavedRowIn => {
  const { saved_at: _, ...rest } = row(key);
  return rest;
};

const flush = () => new Promise((r) => setTimeout(r, 0));

function setup(over: Partial<SavedApi> = {}) {
  const api: SavedApi = {
    list: vi.fn(async () => [row("acme")]),
    put: vi.fn(async (r: SavedRowIn) => ({ ...r, saved_at: "2026-12-26T00:00:00Z" })),
    remove: vi.fn(async () => undefined),
    ...over,
  };
  return { api, store: createSavedStore(api) };
}

const keys = (s: ReturnType<typeof createSavedStore>) => {
  const { rows } = s.getSnapshot();
  return rows.status === "ready" ? rows.data.map((r) => r.key).sort() : rows.status;
};

describe("createSavedStore", () => {
  it("reads the list once however many buttons subscribe", async () => {
    const { api, store } = setup();
    const offs = Array.from({ length: 25 }, () => store.subscribe(() => {}));
    await flush();
    expect(api.list).toHaveBeenCalledTimes(1);
    expect(keys(store)).toEqual(["acme"]);
    offs.forEach((off) => off());
  });

  it("applies a save locally without reading the list again", async () => {
    const { api, store } = setup();
    store.subscribe(() => {});
    await flush();
    const done = store.write(input("globex"), true);
    expect(keys(store)).toEqual(["acme", "globex"]);
    expect(await done).toBe(true);
    expect(api.list).toHaveBeenCalledTimes(1);
    expect(keys(store)).toEqual(["acme", "globex"]);
  });

  it("undoes a failed save and records it", async () => {
    const { store } = setup({
      put: vi.fn(async () => {
        throw new Error("Could not reach Explore.");
      }),
    });
    store.subscribe(() => {});
    await flush();
    expect(await store.write(input("globex"), true)).toBe(false);
    expect(keys(store)).toEqual(["acme"]);
    expect(store.getSnapshot().failed[rowId(input("globex"))]).toBe("save");
  });

  it("puts back a row whose removal failed, and clears the failure on the next try", async () => {
    const remove = vi.fn(async (): Promise<void> => {
      throw new Error("down");
    });
    const { store, api } = setup({ remove });
    store.subscribe(() => {});
    await flush();
    expect(await store.write(input("acme"), false)).toBe(false);
    expect(keys(store)).toEqual(["acme"]);
    expect(store.getSnapshot().failed[rowId(input("acme"))]).toBe("remove");
    remove.mockResolvedValueOnce(undefined);
    expect(await store.write(input("acme"), false)).toBe(true);
    expect(keys(store)).toEqual([]);
    expect(store.getSnapshot().failed).toEqual({});
    expect(api.remove).toHaveBeenCalledTimes(2);
  });

  it("lets a newer click win over an older failed one", async () => {
    let fail: (e: Error) => void = () => {};
    const { store } = setup({
      put: vi.fn(() => new Promise<ApiSavedItem>((_, reject) => (fail = reject))),
    });
    store.subscribe(() => {});
    await flush();
    const first = store.write(input("globex"), true);
    await store.write(input("globex"), false);
    fail(new Error("down"));
    expect(await first).toBe(false);
    expect(keys(store)).toEqual(["acme"]);
    expect(store.getSnapshot().failed).toEqual({});
  });

  it("says when a save was refused because the list is full", async () => {
    const full = Object.assign(new Error("full"), { code: "saved_limit" });
    const { store } = setup({ put: vi.fn(async () => Promise.reject(full)) });
    store.subscribe(() => {});
    await flush();
    await store.write(input("globex"), true);
    expect(Object.values(store.getSnapshot().failed)).toEqual(["full"]);
  });

  it("shows a failed first read as an error, and Try again reads it", async () => {
    const list = vi.fn(async (): Promise<ApiSavedItem[]> => {
      throw new Error("down");
    });
    const { store } = setup({ list });
    store.subscribe(() => {});
    await flush();
    expect(store.getSnapshot().rows.status).toBe("error");
    list.mockResolvedValueOnce([row("acme")]);
    store.refresh();
    expect(store.getSnapshot().rows.status).toBe("loading");
    await flush();
    expect(keys(store)).toEqual(["acme"]);
  });

  it("drops the copy when nothing is subscribed, so the next person reads afresh", async () => {
    const { api, store } = setup();
    const off = store.subscribe(() => {});
    await flush();
    off();
    expect(store.getSnapshot().rows.status).toBe("loading");
    store.subscribe(() => {});
    await flush();
    expect(api.list).toHaveBeenCalledTimes(2);
  });
});
