"use client";

import { fetchReviewQueue, type WaitingDraft } from "@/lib/api-client/client";

import { dataSource } from "./flags";
import { useLive } from "./use-live";

const NONE: WaitingDraft[] = [];

/** Drafts waiting for the person in live mode, newest first. */
export function useLiveReview(): { items: WaitingDraft[]; loaded: boolean; live: boolean } {
  const live = dataSource("people") === "live";
  const state = useLive((token, signal) => fetchReviewQueue(token, signal), "review", live);
  return {
    items: state.status === "ready" ? state.data : NONE,
    loaded: !live || state.status !== "loading",
    live,
  };
}
