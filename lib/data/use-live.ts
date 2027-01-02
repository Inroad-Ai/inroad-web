"use client";

import { useCallback, useEffect, useState } from "react";

import { requireAccessToken, signedInId } from "@/lib/auth-native/browser";

import {
  changeCount,
  forget,
  forgetGoal,
  forgetRequest,
  forgetRequests,
  join,
  keep,
  lastAnswer,
  writeCount,
} from "./live-store";
import type { DataState } from "./types";

const listeners = new Map<string, Set<() => void>>();

/** Reloads every mounted hook whose key starts with `prefix`, after a write. */
export function invalidate(prefix: string): void {
  forget(prefix);
  readAgain((key) => key.startsWith(prefix));
}

/** Reloads the same hooks when nothing was written, such as a count that is read again on every
 * page. Unlike `invalidate` it leaves the last answers of other pages alone. */
export function refresh(prefix: string): void {
  forgetRequests(prefix);
  readAgain((key) => key.startsWith(prefix));
}

/** Reloads what belongs to a goal after another one was opened. The list of goals and the
 * person's own details are the same in every goal, so those stay. */
export function goalChanged(): void {
  readAgain(forgetGoal());
}

function readAgain(matches: (key: string) => boolean): void {
  for (const [key, set] of listeners) {
    if (matches(key)) set.forEach((reload) => reload());
  }
}

/** A page opens in steps: the menu, then the page, then its panels. Each finds an answer this
 * young good enough, instead of asking again for what the one before it just got. */
const JUST_READ_MS = 3_000;

export interface LiveOptions {
  /** Components that ask for this key together, or a moment apart while a page opens, get one
   * request between them. Only for a loader that does nothing but read, because one
   * component's loader runs for all. */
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
    const within = kept ? undefined : JUST_READ_MS;
    const last = (kept || shared) && enabled ? lastAnswer<T>(key, signedInId(), within) : null;
    return last ? { status: "ready", data: last.data } : { status: "loading" };
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let gone = false;
    const owner = signedInId();
    // Only on opening: `tick` moves when something asks for a new answer.
    const recent = shared && tick === 0 ? lastAnswer<T>(key, owner, JUST_READ_MS) : null;
    if (recent) {
      setState({ status: "ready", data: recent.data });
      return;
    }
    const asked = changeCount(key);
    const writes = writeCount();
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
        if ((kept || shared) && owner === signedInId() && asked === changeCount(key)) {
          keep(key, owner, data, writes);
        }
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
