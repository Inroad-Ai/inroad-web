/** "What Inroad knows" and the message change, which schema.d.ts does not
 * describe yet. Delete after the next `pnpm generate-api-client`. */

import type { Client } from "openapi-fetch";

import { ApiError, apiClient, authHeaders, unwrap } from "./client";

export interface KnownItem {
  id: string;
  text: string;
  /** Where it is from, in words. */
  from?: string | null;
  source?: string | null;
  date?: string | null;
  link?: string | null;
}

export interface Knows {
  told: KnownItem[];
  read: KnownItem[];
  guesses: KnownItem[];
  questions: KnownItem[];
}

export type MessageChange = { sound: "shorter" | "warmer" } | { instruction: string };

interface Json<T> {
  content: { "application/json": T };
}

interface Params<Path> {
  path: Path;
  query?: never;
  header?: never;
  cookie?: never;
}

type Goal = { goal_id: string };

interface PendingPaths {
  "/api/goals/{goal_id}/meet-people/knows": {
    get: {
      parameters: Params<Goal>;
      requestBody?: never;
      responses: { 200: Json<Partial<Knows>> };
    };
  };
  "/api/goals/{goal_id}/meet-people/knows/guesses/{id}": {
    post: {
      parameters: Params<Goal & { id: string }>;
      requestBody: Json<{ answer: "true" | "wrong" }>;
      responses: { 200: Json<unknown> };
    };
  };
  "/api/goals/{goal_id}/meet-people/knows/{id}": {
    delete: {
      parameters: Params<Goal & { id: string }>;
      requestBody?: never;
      responses: { 200: Json<unknown> };
    };
  };
  "/api/goals/{goal_id}/meet-people/people/{person_id}/message/change": {
    post: {
      parameters: Params<Goal & { person_id: string }>;
      requestBody: Json<MessageChange>;
      responses: { 200: Json<{ text: string }> };
    };
  };
}

const pending = apiClient as unknown as Client<PendingPaths>;
const UNREACHABLE = "Could not reach Inroad.";

export const isMissing = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404;

/** Null when the API has no such route yet. */
export async function fetchKnows(
  goalId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<Knows | null> {
  const result = await pending.GET("/api/goals/{goal_id}/meet-people/knows", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(accessToken),
    signal,
  });
  if (result.response.status === 404) return null;
  const found = unwrap(result, UNREACHABLE);
  return {
    told: found.told ?? [],
    read: found.read ?? [],
    guesses: found.guesses ?? [],
    questions: found.questions ?? [],
  };
}

export async function answerGuess(
  goalId: string,
  id: string,
  answer: "true" | "wrong",
  accessToken: string,
): Promise<void> {
  const result = await pending.POST("/api/goals/{goal_id}/meet-people/knows/guesses/{id}", {
    params: { path: { goal_id: goalId, id } },
    body: { answer },
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}

export async function forgetFact(goalId: string, id: string, accessToken: string): Promise<void> {
  const result = await pending.DELETE("/api/goals/{goal_id}/meet-people/knows/{id}", {
    params: { path: { goal_id: goalId, id } },
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}

/** A proposed new text for the message. Nothing is saved. */
export async function changeMessage(
  goalId: string,
  personId: string,
  change: MessageChange,
  accessToken: string,
): Promise<string> {
  const result = await pending.POST(
    "/api/goals/{goal_id}/meet-people/people/{person_id}/message/change",
    {
      params: { path: { goal_id: goalId, person_id: personId } },
      body: change,
      headers: authHeaders(accessToken),
    },
  );
  return unwrap(result, UNREACHABLE).text;
}
