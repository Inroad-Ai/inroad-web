"use client";

import { useCallback } from "react";

import { REQUESTS } from "./fixtures/helpers";
import { readShared, useSharedState, writeShared } from "./store";
import type { IntroRequest } from "./types";

const KEY = "p:requests";

/** The only mock user who receives requests today. */
export const HELPER_EMAIL = "david@helper.test";
const HELPER_ID = "david-ahn";

export function useRequests() {
  const [requests, setRequests] = useSharedState<IntroRequest[]>(KEY, REQUESTS);

  const patch = useCallback(
    (id: string, change: Partial<IntroRequest>) =>
      setRequests((list) => list.map((r) => (r.id === id ? { ...r, ...change } : r))),
    [setRequests],
  );

  const add = useCallback((r: IntroRequest) => setRequests((list) => [r, ...list]), [setRequests]);

  return { requests, patch, add };
}

function mutate(fn: (list: IntroRequest[]) => IntroRequest[]) {
  writeShared(KEY, fn(readShared<IntroRequest[]>(KEY, REQUESTS)));
}

/** Mock panel: the first request still looking is matched to a helper who is waiting to answer. */
export function matchFirstLooking() {
  let done = false;
  mutate((list) =>
    list.map((r) => {
      if (done || r.state !== "Looking") return r;
      done = true;
      const toPersonId = r.toPersonId ?? HELPER_ID;
      const isDavid = toPersonId === HELPER_ID;
      return {
        ...r,
        state: "Waiting",
        toPersonId,
        toName: isDavid ? "David Ahn" : r.toName,
        toEmail: isDavid ? HELPER_EMAIL : undefined,
      };
    }),
  );
}

/** Mock panel: the matched person says no. The requester only learns that it did not go ahead. */
export function declineFirstWaiting() {
  let done = false;
  mutate((list) =>
    list.map((r) => {
      if (done || r.state !== "Waiting") return r;
      done = true;
      return { ...r, state: "Did not go ahead" };
    }),
  );
}
