"use client";

import { useEffect, useState } from "react";

import {
  fetchJustMissed,
  letIn,
  previewChoosing,
  type ChoosingPreview,
  type Weights,
} from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { actionError } from "./meet-people";
import { invalidate, useLive } from "./use-live";

const PAUSE_MS = 400;

export type PreviewState = { preview?: ChoosingPreview; error?: string };

/** The list as it would be with these rules, asked for after a short pause. Empty
 * until the first answer. */
export function useChoosingPreview(
  goalId: string,
  weights: Weights,
  leaveOut: string[],
): PreviewState {
  const [state, setState] = useState<PreviewState>({});
  const body = JSON.stringify({ weights, leave_out_titles: leaveOut });

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const token = await requireAccessToken();
        const next = await previewChoosing(goalId, JSON.parse(body), token, controller.signal);
        if (!controller.signal.aborted) setState({ preview: next });
      } catch (caught) {
        // Saving still works without it.
        if (!controller.signal.aborted) setState({ error: actionError(caught) });
      }
    }, PAUSE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [goalId, body]);

  return state;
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
