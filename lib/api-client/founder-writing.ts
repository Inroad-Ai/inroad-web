/** How a founder's emails sound. Same transport and errors as client.ts. */

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type FounderWriting = components["schemas"]["FounderWritingOut"];
export type FounderWritingChange = components["schemas"]["FounderWritingIn"];
export type FounderSample = components["schemas"]["FounderSample"];
export type FounderSoundIn = components["schemas"]["FounderSoundIn"];

const UNREACHABLE = "Could not reach IntroLee. Check your connection and try again.";

export async function fetchFounderWriting(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderWriting> {
  const result = await apiClient.GET("/api/goals/{goal_id}/founder/writing", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function saveFounderWriting(
  goalId: string,
  body: FounderWritingChange,
  accessToken: string,
): Promise<FounderWriting> {
  const result = await apiClient.PUT("/api/goals/{goal_id}/founder/writing", {
    params: { path: { goal_id: goalId } },
    body,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function writeFounderSample(
  goalId: string,
  body: components["schemas"]["FounderSampleIn"],
  accessToken: string,
): Promise<FounderSample> {
  const result = await apiClient.POST("/api/goals/{goal_id}/founder/writing/sample", {
    params: { path: { goal_id: goalId } },
    body,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function changeFounderSound(
  goalId: string,
  personId: string,
  body: FounderSoundIn,
  accessToken: string,
): Promise<string> {
  const result = await apiClient.POST("/api/goals/{goal_id}/founder/outreach/{person_id}/sound", {
    params: { path: { goal_id: goalId, person_id: personId } },
    body,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE).body;
}
