/** The meet people journey's calls: start a people search for a goal and read
 * it back. Same transport and errors as client.ts. */

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type MeetPeopleRun = components["schemas"]["MeetPeopleRun"];
export type MeetPerson = components["schemas"]["MeetPerson"];
export type MeetSource = components["schemas"]["MeetSource"];

const UNREACHABLE = "Could not reach the people search.";

/** Starts a search for the goal, or returns the one already running. */
export async function startMeetPeopleSearch(
  goalId: string,
  accessToken: string,
): Promise<MeetPeopleRun> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/search", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function fetchLatestMeetPeopleSearch(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<MeetPeopleRun> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/search/latest", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function fetchMeetPeopleSearch(
  goalId: string,
  runId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<MeetPeopleRun> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/search/{run_id}", {
    params: { path: { goal_id: goalId, run_id: runId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}
