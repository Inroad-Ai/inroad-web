"use client";

import { useEffect, useState } from "react";

import {
  fetchJustMissed,
  letIn,
  previewChoosing,
  type ChoosingPreview,
} from "@/lib/api-client/meet-choosing-pending";
import type { Weights } from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate, useLive } from "./use-live";

const PAUSE_MS = 400;

/** The list as it would be with these rules, asked for after a short pause. Undefined
 * until the first answer; null hides "What changes": the API does not have it, or it
 * could not be read. */
export function useChoosingPreview(
  goalId: string,
  weights: Weights,
  leaveOut: string[],
): ChoosingPreview | null | undefined {
  const [preview, setPreview] = useState<ChoosingPreview | null>();
  const body = JSON.stringify({ weights, leave_out_titles: leaveOut });

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const token = await requireAccessToken();
        const next = await previewChoosing(goalId, JSON.parse(body), token, controller.signal);
        if (!controller.signal.aborted) setPreview(next);
      } catch {
        // Saving still works without it.
        if (!controller.signal.aborted) setPreview(null);
      }
    }, PAUSE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [goalId, body]);

  return preview;
}

export const useJustMissed = (goalId: string) =>
  useLive(
    (token, signal) => fetchJustMissed(goalId, token, signal),
    `meet-people:${goalId}:just-missed`,
  );

export async function letThemIn(goalId: string, id: string): Promise<void> {
  await letIn(goalId, id, await requireAccessToken());
  invalidate(`meet-people:${goalId}`);
}
