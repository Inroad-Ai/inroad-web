"use client";

/** A founder's reply set to be sent later. */

import { apiClient, authHeaders, unwrap } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate, useLive } from "./use-live";

export type ScheduledReply = components["schemas"]["FounderScheduledReplyOut"];

export const REPLY_LATER_KEY = "founder-reply-later";
const PATH = "/api/goals/{goal_id}/founder/outreach/{person_id}/reply/scheduled";
const UNREACHABLE = "Could not reach IntroLee. Check your connection and try again.";

const params = (goalId: string, personId: string) => ({
  path: { goal_id: goalId, person_id: personId },
});

export function useScheduledReply(goalId: string, personId: string) {
  return useLive<ScheduledReply | null>(async (token, signal) => {
    const result = await apiClient.GET(PATH, {
      params: params(goalId, personId),
      headers: authHeaders(token),
      signal,
    });
    return result.data === null ? null : unwrap(result, UNREACHABLE);
  }, `${REPLY_LATER_KEY}:${goalId}:${personId}`);
}

function reload() {
  invalidate(REPLY_LATER_KEY);
  invalidate("founder-notices");
}

export async function scheduleReply(
  goalId: string,
  personId: string,
  body: components["schemas"]["FounderReplyScheduleIn"],
): Promise<void> {
  unwrap(
    await apiClient.PUT(PATH, {
      params: params(goalId, personId),
      headers: authHeaders(await requireAccessToken()),
      body,
    }),
    UNREACHABLE,
  );
  reload();
}

export async function cancelReply(goalId: string, personId: string): Promise<void> {
  try {
    const result = await apiClient.DELETE(PATH, {
      params: params(goalId, personId),
      headers: authHeaders(await requireAccessToken()),
    });
    if (result.error) unwrap(result, UNREACHABLE);
  } finally {
    // On a refusal it has already gone, so it is read again either way.
    reload();
  }
}
