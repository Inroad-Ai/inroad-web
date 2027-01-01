"use client";

import { fetchReviewQueue, type WaitingDraft } from "@/lib/api-client/client";

import { useLive } from "./use-live";

const NONE: WaitingDraft[] = [];

/** Drafts waiting for the person, newest first. */
export function useLiveReview(): {
  items: WaitingDraft[];
  loaded: boolean;
  /** Why the drafts could not be read. An empty list then does not mean nothing is waiting. */
  problem: string | null;
  reload: () => void;
} {
  const state = useLive((token, signal) => fetchReviewQueue(token, signal), "review", true, {
    shared: true,
  });
  return {
    items: state.status === "ready" ? state.data : NONE,
    loaded: state.status !== "loading",
    problem: state.status === "error" ? state.message : null,
    reload: state.reload,
  };
}
