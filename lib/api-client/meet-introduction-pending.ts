/** Introduction fields and calls the API ships that schema.d.ts does not
 * describe yet. Delete after the next `pnpm generate-api-client`. */

import type { Client } from "openapi-fetch";

import { apiClient, authHeaders, unwrap } from "./client";
import type { Introduction, IntroLength } from "./meet-people";

/** True while she has said not now: nobody writes to them then. */
export const isSetAside = (person: object): boolean =>
  Boolean((person as { not_now?: unknown }).not_now);

export interface TheyMayAsk {
  question: string;
  answer?: string | null;
  source?: string | null;
}

export type IntroductionNow = Introduction & {
  you_ask?: string | null;
  you_give?: string | null;
  they_may_ask?: TheyMayAsk[];
};

interface Json<T> {
  content: { "application/json": T };
}

interface Route<Body, Answer> {
  parameters: {
    path: { goal_id: string };
    query?: never;
    header?: never;
    cookie?: never;
  };
  requestBody: Json<Body>;
  responses: { 200: Json<Answer> };
}

interface PendingPaths {
  "/api/goals/{goal_id}/meet-people/introduction/change": {
    post: Route<{ length: IntroLength; wish: string }, { text: string }>;
  };
  "/api/goals/{goal_id}/meet-people/introduction": {
    put: Route<{ you_ask?: string; you_give?: string }, IntroductionNow>;
  };
}

const pending = apiClient as unknown as Client<PendingPaths>;
const UNREACHABLE = "Could not reach the people search.";

/** One new version of one length. Nothing is saved. */
export async function changeIntroduction(
  goalId: string,
  length: IntroLength,
  wish: string,
  accessToken: string,
): Promise<string> {
  const result = await pending.POST("/api/goals/{goal_id}/meet-people/introduction/change", {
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
  const result = await pending.PUT("/api/goals/{goal_id}/meet-people/introduction", {
    params: { path: { goal_id: goalId } },
    body: values,
    headers: authHeaders(accessToken),
  });
  unwrap(result, UNREACHABLE);
}
