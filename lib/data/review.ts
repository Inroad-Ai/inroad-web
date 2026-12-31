"use client";

import { fetchReviewQueue, type WaitingDraft } from "@/lib/api-client/client";

import { useLive } from "./use-live";

const NONE: WaitingDraft[] = [];

/** Drafts waiting for the person, newest first. */
export function useLiveReview(): { items: WaitingDraft[]; loaded: boolean } {
  const state = useLive((token, signal) => fetchReviewQueue(token, signal), "review", true, {
    shared: true,
  });
  return {
    items: state.status === "ready" ? state.data : NONE,
    loaded: state.status !== "loading",
  };
}
