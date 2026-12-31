"use client";

import { useCallback, useEffect, useState } from "react";

import { requireAccessToken, signedInId } from "@/lib/auth-native/browser";

import {
  changeCount,
  forget,
  forgetRequest,
  forgetRequests,
  join,
  keep,
  lastAnswer,
} from "./live-store";
import type { DataState } from "./types";

const listeners = new Map<string, Set<() => void>>();

/** Reloads every mounted hook whose key starts with `prefix`, after a write. */
export function invalidate(prefix: string): void {
  forget(prefix);
  readAgain(prefix);
}

/** Reloads the same hooks when nothing was written, such as a count that is read again on every
 * page. Unlike `invalidate` it leaves the last answers of other pages alone. */
export function refresh(prefix: string): void {
  forgetRequests(prefix);
  readAgain(prefix);
}

function readAgain(prefix: string): void {
  for (const [key, set] of listeners) {
    if (key.startsWith(prefix)) set.forEach((reload) => reload());
  }
}

export interface LiveOptions {
  /** Components that ask for this key at the same time get one request between them. Only
   * for a loader that does nothing but read, because one component's loader runs for all. */
  shared?: boolean;
  /** Shows the last answer while it is read again. Not for data that fills in a form: the
   * form would start from the old values. */
  kept?: boolean;
}

/** Runs a loader with the signed-in token. `reload` runs it again without
 * clearing what is on screen, so a refresh never flashes a skeleton. */
export function useLive<T>(
  load: (token: string, signal: AbortSignal) => Promise<T>,
  key: string,
  enabled = true,
  { shared = false, kept = false }: LiveOptions = {},
): DataState<T> & { reload: () => void } {
  const [state, setState] = useState<DataState<T>>(() => {
    const last = kept && enabled ? lastAnswer<T>(key, signedInId()) : null;
    return last ? { status: "ready", data: last.data } : { status: "loading" };
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let gone = false;
    const owner = signedInId();
    const asked = changeCount();
    const start = async (signal: AbortSignal) => load(await requireAccessToken(), signal);
    const controller = new AbortController();
    const request = shared
      ? join(key, owner, start)
      : { answer: start(controller.signal), leave: () => controller.abort() };
    (async () => {
      try {
        const data = await request.answer;
        if (gone) return;
        // Another tab may have signed in as someone else while this was on its way.
        if (kept && owner === signedInId() && asked === changeCount()) keep(key, owner, data);
        setState({ status: "ready", data });
      } catch (caught) {
        if (gone) return;
        setState({
          status: "error",
          message: caught instanceof Error ? caught.message : "Something went wrong.",
        });
      }
    })();
    return () => {
      gone = true;
      request.leave();
    };
    // `key` stands for the loader's inputs; the loader itself is recreated each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick, enabled]);

  const again = useCallback(() => setTick((n) => n + 1), []);
  const reload = useCallback(() => {
    forgetRequest(key);
    again();
  }, [key, again]);
  // `invalidate` has already dropped the old request, so everyone told here shares the next.
  useOnInvalidate(key, again, enabled);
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
