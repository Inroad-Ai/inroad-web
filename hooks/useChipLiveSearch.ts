"use client";

import { useEffect, useState } from "react";

import {
  fetchChipLiveSearch,
  startChipLiveSearch,
  type DiscoverResultItem,
} from "@/lib/api-client/client";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";

export type LiveStatus = "idle" | "searching" | "done" | "failed";

const POLL_MS = 3000;
const MAX_POLLS = 60;

/** The slower background search for a chip: starts it, then polls until it ends. */
export function useChipLiveSearch(slug: string | null, refreshKey = 0) {
  const [items, setItems] = useState<DiscoverResultItem[]>([]);
  const [status, setStatus] = useState<LiveStatus>("idle");

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    const { signal } = controller;
    setItems([]);
    setStatus("searching");

    async function run(chip: string) {
      try {
        const token = await ensureValidAccessToken();
        if (!token) throw new Error("no session");
        const runId = await startChipLiveSearch(chip, token, signal);
        for (let poll = 0; poll < MAX_POLLS; poll += 1) {
          await new Promise((resolve) => setTimeout(resolve, POLL_MS));
          if (signal.aborted) return;
          const fresh = (await ensureValidAccessToken()) ?? token;
          const state = await fetchChipLiveSearch(runId, fresh, signal);
          if (state.status === "searching") continue;
          if (state.status === "done") {
            setItems(state.items ?? []);
            setStatus("done");
          } else {
            setStatus("failed");
          }
          return;
        }
        setStatus("failed");
      } catch {
        if (!signal.aborted) setStatus("failed");
      }
    }

    void run(slug);
    return () => controller.abort();
  }, [slug, refreshKey]);

  return { items, status };
}
