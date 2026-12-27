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
  return unwrap(result, "Could not reach Inroad. Check your connection and try again.");
}
