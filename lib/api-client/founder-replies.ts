/** The founder's reply to a customer who answered. Same transport and errors as
 * client.ts. */

import { apiClient, authHeaders, unwrap } from "./client";
import type { FounderReply, FounderReplyIn } from "./pending-paths";

export type { FounderReply, FounderReplyIn };

export async function writeFounderReply(
  goalId: string,
  personId: string,
  body: FounderReplyIn,
  accessToken: string,
): Promise<FounderReply> {
  const result = await apiClient.POST("/api/goals/{goal_id}/founder/outreach/{person_id}/reply", {
    params: { path: { goal_id: goalId, person_id: personId } },
    body,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, "Could not reach Introlee. Check your connection and try again.");
}

/** Irreversible: sends from the founder's Gmail. Call only on their confirm click. */
export async function sendFounderReply(
  goalId: string,
  personId: string,
  body: { text: string; allow_risky: boolean },
  accessToken: string,
) {
  const result = await apiClient.POST(
    "/api/goals/{goal_id}/founder/outreach/{person_id}/reply/send",
    {
      params: { path: { goal_id: goalId, person_id: personId } },
      body,
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(
    result,
    "We could not confirm this was sent. Check your Gmail Sent folder before sending it again.",
  );
}
