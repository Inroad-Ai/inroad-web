/** The meet people journey's calls: start a people search for a goal and read
 * it back. Same transport and errors as client.ts. */

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type MeetPeopleRun = components["schemas"]["MeetPeopleRun"];
export type MeetPerson = components["schemas"]["MeetPerson"];
export type MeetSource = components["schemas"]["MeetSource"];
export type FitCheck = components["schemas"]["FitCheck"];
export type MeetProgressStep = components["schemas"]["MeetProgressStep"];
export type MeetPreviewPerson = components["schemas"]["MeetPreviewPerson"];
export type MeetGoalPeople = components["schemas"]["MeetGoalPeople"];
export type MeetSearchGroup = components["schemas"]["MeetSearchGroup"];

const UNREACHABLE = "Could not reach the people search.";
/** The API's answer when Find more has no wider round left. */
export const AS_WIDE_AS_IT_GETS = "search_as_wide_as_it_gets";

/** Asks a running search to stop, keeping or discarding what it found. */
export async function stopMeetPeopleSearch(
  goalId: string,
  runId: string,
  keep: boolean,
  accessToken: string,
): Promise<MeetPeopleRun> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/search/{run_id}/stop", {
    params: { path: { goal_id: goalId, run_id: runId } },
    body: { keep },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

/** Starts a search for the goal, or returns the one already running. Find
 * more goes on past the rounds the last search used. */
export async function startMeetPeopleSearch(
  goalId: string,
  accessToken: string,
  { findMore = false }: { findMore?: boolean } = {},
): Promise<MeetPeopleRun> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/search", {
    params: { path: { goal_id: goalId }, query: findMore ? { find_more: true } : {} },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

/** Every person the goal's searches found, grouped by search. */
export async function fetchMeetGoalPeople(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<MeetGoalPeople> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/people", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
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

/** Saves the goal's words and its title together, so the goal switcher names
 * what the search is for. */
export async function saveMeetGoal(
  goalId: string,
  title: string,
  intent: Record<string, unknown>,
  accessToken: string,
): Promise<void> {
  const result = await apiClient.PATCH("/api/goals/{goal_id}", {
    params: { path: { goal_id: goalId } },
    body: { title, intent },
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}
