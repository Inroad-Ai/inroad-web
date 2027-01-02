/** The meet people journey's calls: start a people search for a goal and read
 * it back. Same transport and errors as client.ts. */

import { capture } from "@/lib/analytics";

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";
import { takeEvents } from "./sse";

type Schemas = components["schemas"];
// `Required` below: the API always sends these fields; the schema marks the
// ones with a default as optional.

export type MeetPeopleRun = Schemas["MeetPeopleRun"];
export type MeetPerson = Schemas["MeetPerson"];
export type MeetSource = Schemas["MeetSource"];
export type FitCheck = Schemas["FitCheck"];
export type MeetProgressStep = Schemas["MeetProgressStep"];
export type MeetPreviewPerson = Schemas["MeetPreviewPerson"];
export type MeetGoalPeople = Schemas["MeetGoalPeople"];
export type MeetSearchGroup = Schemas["MeetSearchGroup"];
export type CommonGround = Schemas["CommonGround"];
export type Conversation = NonNullable<MeetPerson["conversation"]>;
export type Meeting = NonNullable<MeetPerson["meeting"]>;
export type MeetingTime = Schemas["MeetingIn"];
export type MeetingOutcome = Schemas["OutcomeIn"];
export type MeetingSummary = Required<Schemas["Summary"]>;
export type Promised = NonNullable<MeetingOutcome["promises"]>[number];
export type Connections = Required<Schemas["Connections"]>;
export type ConnectionPath = Schemas["ConnectionPath"];
export type ConnectedPerson = Schemas["UnconnectedPerson"];
export type Introduction = Required<Schemas["Introduction"]>;
export type IntroLength = "one_line" | "two_lines" | "half_minute";
export type Weights = Schemas["Weights"];
export type Choosing = Required<Schemas["Choosing"]>;
export type MeetingPrep = NonNullable<Meeting["prep"]>;
export type CheckItem = Schemas["ChecklistItem"];
export type Remembered = Schemas["Remember"];
export type NotNow = Schemas["NotNow"];
export type TheyMayAsk = Schemas["TheyMayAsk"];
export type ChoosingPreview = Schemas["ChoosingPreview"];
export type PreviewPerson = Schemas["PreviewPerson"];
export type PreviewSignal = Schemas["PreviewSignal"];
export type JustMissed = Schemas["JustMissed"];
export type Writing = Schemas["Writing"];
export type WritingTone = Schemas["WritingTone"];
export type WritingPreview = Schemas["WritingPreview"];
export type KnownItem = Schemas["KnownItem"];
export type Knows = Required<Schemas["Knows"]>;
export type MessageChange = Schemas["MessageChangeIn"];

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

/** Follows a running search: `onRun` gets the whole run each time it changed.
 * Resolves when the stream ends, which can be before the search does. */
export async function streamMeetPeopleSearch(
  goalId: string,
  runId: string,
  accessToken: string,
  onRun: (run: MeetPeopleRun) => void,
  signal: AbortSignal,
): Promise<void> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/search/{run_id}/stream", {
    params: { path: { goal_id: goalId, run_id: runId } },
    headers: authHeaders(accessToken),
    signal,
    parseAs: "stream",
  });
  const body = unwrap(result, UNREACHABLE) as unknown as ReadableStream<Uint8Array> | null;
  if (!body) return;
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      const { events, rest } = takeEvents(buffer + decoder.decode(value, { stream: true }));
      buffer = rest;
      const newest = events[events.length - 1];
      if (newest) onRun(JSON.parse(newest) as MeetPeopleRun);
    }
  } finally {
    reader.releaseLock();
  }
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
  return unwrap(result, UNREACHABLE) as MeetingSummary;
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
  return unwrap(result, UNREACHABLE) as Connections;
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
  return unwrap(result, UNREACHABLE) as Introduction;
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
  return unwrap(result, UNREACHABLE) as Introduction;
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
  return unwrap(result, UNREACHABLE) as Introduction;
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
  return unwrap(result, UNREACHABLE) as Choosing;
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
  return unwrap(result, UNREACHABLE) as Choosing;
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
  return unwrap(result, UNREACHABLE).writing_rules ?? [];
}

export async function saveWritingRules(rules: string[], accessToken: string): Promise<string[]> {
  const result = await apiClient.PUT("/api/settings", {
    body: { writing_rules: rules },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE).writing_rules ?? [];
}

export async function saveMeetingPrep(
  goalId: string,
  personId: string,
  changes: Schemas["PrepIn"],
  accessToken: string,
): Promise<void> {
  const result = await apiClient.PUT(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/prep",
    {
      params: { path: personPath(goalId, personId) },
      body: changes,
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, UNREACHABLE);
}

export async function putAnswer(
  goalId: string,
  personId: string,
  changes: Schemas["AnswerIn"],
  accessToken: string,
): Promise<void> {
  const result = await apiClient.PUT("/api/goals/{goal_id}/meet-people/people/{person_id}/answer", {
    params: { path: personPath(goalId, personId) },
    body: changes,
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}

export async function deleteAnswer(
  goalId: string,
  personId: string,
  accessToken: string,
): Promise<void> {
  const result = await apiClient.DELETE(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/answer",
    { params: { path: personPath(goalId, personId) }, headers: authHeaders(accessToken) },
  );
  if (result.response.status !== 204) unwrap(result, UNREACHABLE);
}

export async function putNotNow(
  goalId: string,
  personId: string,
  changes: Schemas["NotNowIn"],
  accessToken: string,
): Promise<void> {
  const result = await apiClient.PUT(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/not-now",
    {
      params: { path: personPath(goalId, personId) },
      body: changes,
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, UNREACHABLE);
}

export async function deleteNotNow(
  goalId: string,
  personId: string,
  accessToken: string,
): Promise<void> {
  const result = await apiClient.DELETE(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/not-now",
    { params: { path: personPath(goalId, personId) }, headers: authHeaders(accessToken) },
  );
  unwrap(result, UNREACHABLE);
}

/** A proposed new text for the message. Nothing is saved. */
export async function changeMessage(
  goalId: string,
  personId: string,
  change: MessageChange,
  accessToken: string,
): Promise<string> {
  const result = await apiClient.POST(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/message/change",
    {
      params: { path: personPath(goalId, personId) },
      body: change,
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(result, UNREACHABLE).text;
}

/** One new version of one length. Nothing is saved. */
export async function changeIntroduction(
  goalId: string,
  length: IntroLength,
  wish: string,
  accessToken: string,
): Promise<string> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/introduction/change", {
    params: { path: { goal_id: goalId } },
    body: { length, wish },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE).text;
}

export async function saveAskAndGive(
  goalId: string,
  values: { you_ask?: string; you_give?: string },
  accessToken: string,
): Promise<void> {
  const result = await apiClient.PUT("/api/goals/{goal_id}/meet-people/introduction", {
    params: { path: { goal_id: goalId } },
    body: values,
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}

/** The list as these rules would give it. Nothing is saved. */
export async function previewChoosing(
  goalId: string,
  changes: Schemas["ChoosingPreviewIn"],
  accessToken: string,
  signal?: AbortSignal,
): Promise<ChoosingPreview> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/choosing/preview", {
    params: { path: { goal_id: goalId } },
    body: changes,
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, "Could not show what changes.");
}

export async function fetchJustMissed(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<JustMissed[]> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/just-missed", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function letIn(goalId: string, missedId: string, accessToken: string): Promise<void> {
  const result = await apiClient.POST(
    "/api/goals/{goal_id}/meet-people/just-missed/{missed_id}/let-in",
    {
      params: { path: { goal_id: goalId, missed_id: missedId } },
      headers: authHeaders(accessToken),
    },
  );
  unwrap(result, UNREACHABLE);
}

/** The tone and what edits to messages taught. */
export async function fetchWriting(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Writing> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/writing", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

/** One model call. Nothing is saved. */
export async function previewWriting(
  goalId: string,
  body: Schemas["WritingPreviewIn"],
  accessToken: string,
): Promise<WritingPreview> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/writing/preview", {
    params: { path: { goal_id: goalId } },
    body,
    headers: authHeaders(accessToken),
  });
  return unwrap(result, "Could not write it. Try again.");
}

export async function saveWritingTone(tone: WritingTone, accessToken: string): Promise<void> {
  const result = await apiClient.PUT("/api/settings", {
    body: { writing_tone: tone },
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}

const knows = (found: Schemas["Knows"]): Knows => ({
  told: found.told ?? [],
  read: found.read ?? [],
  guesses: found.guesses ?? [],
  questions: found.questions ?? [],
});

export async function fetchKnows(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Knows> {
  const result = await apiClient.GET("/api/goals/{goal_id}/meet-people/knows", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return knows(unwrap(result, UNREACHABLE));
}

export async function answerGuess(
  goalId: string,
  guessId: string,
  answer: "true" | "wrong",
  accessToken: string,
): Promise<void> {
  const result = await apiClient.POST("/api/goals/{goal_id}/meet-people/knows/guesses/{guess_id}", {
    params: { path: { goal_id: goalId, guess_id: guessId } },
    body: { answer },
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}

export async function forgetFact(
  goalId: string,
  factId: string,
  accessToken: string,
): Promise<void> {
  const result = await apiClient.DELETE("/api/goals/{goal_id}/meet-people/knows/{fact_id}", {
    params: { path: { goal_id: goalId, fact_id: factId } },
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
  capture("profile_updated", accessToken, {});
}
