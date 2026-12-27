/** The meet people journey's calls: start a people search for a goal and read
 * it back. Same transport and errors as client.ts. */

import { apiClient, authHeaders, unwrap, type UserSettingsUpdate } from "./client";
import type {
  Choosing,
  Connections,
  FitCheckOut,
  Introduction,
  IntroLength,
  Meeting,
  MeetingOutcome,
  MeetingSummary,
  MeetingTime,
  MeetPersonExtra,
  Weights,
} from "./meet-people-pending";
import type { components } from "./schema";

export type * from "./meet-people-pending";

export type MeetSource = components["schemas"]["MeetSource"];
export type MeetProgressStep = components["schemas"]["MeetProgressStep"];
export type MeetPreviewPerson = components["schemas"]["MeetPreviewPerson"];
export type FitCheck = FitCheckOut;
export type MeetPerson = Omit<components["schemas"]["MeetPerson"], "fit_breakdown"> &
  MeetPersonExtra & { fit_breakdown?: FitCheck[] };
type SchemaRun = components["schemas"]["MeetPeopleRun"];
export type MeetPeopleRun = Omit<SchemaRun, "people"> & { people?: MeetPerson[] };
type SchemaGroup = components["schemas"]["MeetSearchGroup"];
export type MeetSearchGroup = Omit<SchemaGroup, "people"> & { people?: MeetPerson[] };
type SchemaGoalPeople = components["schemas"]["MeetGoalPeople"];
export type MeetGoalPeople = Omit<SchemaGoalPeople, "in_progress" | "current" | "earlier"> & {
  in_progress?: MeetPerson[];
  current?: MeetSearchGroup | null;
  earlier?: MeetSearchGroup[];
};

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

const personPath = (goalId: string, personId: string) => ({
  goal_id: goalId,
  person_id: personId,
});

export async function saveMeeting(
  goalId: string,
  personId: string,
  time: MeetingTime,
  accessToken: string,
): Promise<Meeting> {
  const result = await apiClient.PUT(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting",
    {
      params: { path: personPath(goalId, personId) },
      body: time,
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(result, UNREACHABLE);
}

export async function cancelMeeting(
  goalId: string,
  personId: string,
  accessToken: string,
): Promise<void> {
  const result = await apiClient.DELETE(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting",
    { params: { path: personPath(goalId, personId) }, headers: authHeaders(accessToken) },
  );
  if (result.response.status !== 204) unwrap(result, UNREACHABLE);
}

export async function prepareMeeting(
  goalId: string,
  personId: string,
  accessToken: string,
): Promise<Meeting> {
  const result = await apiClient.POST(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/prep",
    { params: { path: personPath(goalId, personId) }, headers: authHeaders(accessToken) },
  );
  return unwrap(result, UNREACHABLE);
}

export async function summarizeMeeting(
  goalId: string,
  personId: string,
  notes: string,
  accessToken: string,
): Promise<MeetingSummary> {
  const result = await apiClient.POST(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/summary",
    {
      params: { path: personPath(goalId, personId) },
      body: { notes },
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(result, UNREACHABLE);
}

export async function saveMeetingOutcome(
  goalId: string,
  personId: string,
  outcome: MeetingOutcome,
  accessToken: string,
): Promise<Meeting> {
  const result = await apiClient.PUT(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/outcome",
    {
      params: { path: personPath(goalId, personId) },
      body: outcome,
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(result, UNREACHABLE);
}

export async function writeReply(
  goalId: string,
  personId: string,
  theirMessage: string,
  wish: string,
  accessToken: string,
): Promise<string> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/people/{person_id}/reply", {
    params: { path: personPath(goalId, personId) },
    body: { their_message: theirMessage, ...(wish ? { wish } : {}) },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE).text;
}

export async function fetchMeetConnections(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Connections> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/connections", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function fetchIntroduction(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Introduction> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/introduction", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function writeIntroduction(
  goalId: string,
  replace: boolean,
  accessToken: string,
): Promise<Introduction> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/introduction/write", {
    params: { path: { goal_id: goalId }, query: replace ? { replace: true } : {} },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function saveIntroduction(
  goalId: string,
  texts: Partial<Record<IntroLength, string>>,
  accessToken: string,
): Promise<Introduction> {
  const result = await apiClient.PUT("/api/goals/{goal_id}/meet-people/introduction", {
    params: { path: { goal_id: goalId } },
    body: texts,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function fetchChoosing(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Choosing> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/choosing", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function saveChoosing(
  goalId: string,
  changes: { weights?: Weights; leave_out_titles?: string[] },
  accessToken: string,
): Promise<Choosing> {
  const result = await apiClient.PUT("/api/goals/{goal_id}/meet-people/choosing", {
    params: { path: { goal_id: goalId } },
    body: changes,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

/** The writing rules live in the user settings, which every journey shares. */
export async function fetchWritingRules(
  accessToken: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const result = await apiClient.GET("/api/settings", {
    headers: authHeaders(accessToken),
    signal,
  });
  const settings = unwrap(result, UNREACHABLE) as { writing_rules?: string[] };
  return settings.writing_rules ?? [];
}

export async function saveWritingRules(rules: string[], accessToken: string): Promise<string[]> {
  const body: UserSettingsUpdate & { writing_rules: string[] } = { writing_rules: rules };
  const result = await apiClient.PUT("/api/settings", { body, headers: authHeaders(accessToken) });
  const settings = unwrap(result, UNREACHABLE) as { writing_rules?: string[] };
  return settings.writing_rules ?? [];
}
