"use client";

import { useCallback, useEffect, useState } from "react";

import { requireAccessToken } from "@/lib/auth-native/browser";

import type { DataState } from "./types";

const listeners = new Map<string, Set<() => void>>();

/** Reloads every mounted hook whose key starts with `prefix`, after a write. */
export function invalidate(prefix: string): void {
  for (const [key, set] of listeners) {
    if (key.startsWith(prefix)) set.forEach((reload) => reload());
  }
}

/** Runs a loader with the signed-in token. `reload` runs it again without
 * clearing what is on screen, so a refresh never flashes a skeleton. */
export function useLive<T>(
  load: (token: string, signal: AbortSignal) => Promise<T>,
  key: string,
  enabled = true,
): DataState<T> & { reload: () => void } {
  const [state, setState] = useState<DataState<T>>({ status: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    (async () => {
      try {
        const token = await requireAccessToken();
        const data = await load(token, controller.signal);
        if (!controller.signal.aborted) setState({ status: "ready", data });
      } catch (caught) {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message: caught instanceof Error ? caught.message : "Something went wrong.",
        });
      }
    })();
    return () => controller.abort();
    // `key` stands for the loader's inputs; the loader itself is recreated each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick, enabled]);

  const reload = useCallback(() => setTick((n) => n + 1), []);
  useOnInvalidate(key, reload, enabled);
  return { ...state, reload };
}

/** Runs `reload` when a write invalidates `key`, for data loaded some other way. */
export function useOnInvalidate(key: string, reload: () => void, enabled = true): void {
  useEffect(() => {
    if (!enabled) return;
    const set = listeners.get(key) ?? new Set();
    set.add(reload);
    listeners.set(key, set);
    return () => {
      set.delete(reload);
    };
  }, [key, enabled, reload]);
}
