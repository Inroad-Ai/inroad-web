/** How we choose, How we write and Home: what the API is adding and schema.d.ts does not
 * describe yet. Every new field is optional, and a route that answers 404 gives null, so
 * the screen hides that part. Fold into meet-people.ts after the next
 * `pnpm generate-api-client`. */

import { ApiError, apiClient, authHeaders, unwrap } from "./client";
import type { Weights } from "./meet-people";

export interface NotNow {
  since?: string | null;
  ask_again_on?: string | null;
}

export interface ChoosingPreview {
  people?: {
    person_id: string;
    name: string;
    /** Positions start at 1. */
    before: number;
    after: number;
    /** The score behind the order, 0 to 100. */
    rank?: number;
  }[];
  left_out?: { person_id: string; name: string; title?: string | null }[];
}

export interface JustMissed {
  id: string;
  name: string;
  title?: string | null;
  org?: string | null;
  reason?: string | null;
  source_url?: string | null;
}

export type WritingTone = "like_me" | "friendly" | "direct" | "formal";

export interface Writing {
  tone?: WritingTone;
  learned?: { before?: string | null; after?: string | null; times?: number }[];
  learned_from?: number;
}

export interface WritingPreview {
  person_id: string;
  name: string;
  subject?: string | null;
  body: string;
  words?: number;
}

type Call = (
  path: string,
  init: {
    params?: { path: Record<string, string> };
    body?: unknown;
    headers: Record<string, string>;
    signal?: AbortSignal;
  },
) => Promise<{ data?: unknown; error?: unknown; response: Response }>;

interface Request {
  path?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
}

/** Null when the API does not have the route yet. */
async function ifThere<T>(
  method: "GET" | "POST" | "PUT",
  url: string,
  request: Request,
  accessToken: string,
  failed: string,
): Promise<T | null> {
  const call = apiClient[method] as unknown as Call;
  const result = await call(url, {
    ...(request.path ? { params: { path: request.path } } : {}),
    body: request.body,
    headers: authHeaders(accessToken),
    signal: request.signal,
  });
  try {
    return unwrap(result, failed) as T;
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) return null;
    throw caught;
  }
}

const GOAL = "/api/goals/{goal_id}/meet-people";

/** Nothing is saved. */
export const previewChoosing = (
  goalId: string,
  changes: { weights?: Weights; leave_out_titles?: string[] },
  accessToken: string,
  signal?: AbortSignal,
) =>
  ifThere<ChoosingPreview>(
    "POST",
    `${GOAL}/choosing/preview`,
    { path: { goal_id: goalId }, body: changes, signal },
    accessToken,
    "Could not show what changes.",
  );

export const fetchJustMissed = (goalId: string, accessToken: string, signal?: AbortSignal) =>
  ifThere<JustMissed[]>(
    "GET",
    `${GOAL}/just-missed`,
    { path: { goal_id: goalId }, signal },
    accessToken,
    "Could not load who just missed.",
  );

export const letIn = (goalId: string, id: string, accessToken: string) =>
  ifThere<unknown>(
    "POST",
    `${GOAL}/just-missed/{id}/let-in`,
    { path: { goal_id: goalId, id } },
    accessToken,
    "Could not add them.",
  );

export const fetchWriting = (goalId: string, accessToken: string, signal?: AbortSignal) =>
  ifThere<Writing>(
    "GET",
    `${GOAL}/writing`,
    { path: { goal_id: goalId }, signal },
    accessToken,
    "Could not load how we write.",
  );

/** One model call. Nothing is saved. */
export const previewWriting = (
  goalId: string,
  body: { writing_rules?: string[]; writing_tone?: WritingTone; person_id?: string },
  accessToken: string,
) =>
  ifThere<WritingPreview>(
    "POST",
    `${GOAL}/writing/preview`,
    { path: { goal_id: goalId }, body },
    accessToken,
    "Could not write it. Try again.",
  );

export const saveWritingTone = (tone: WritingTone, accessToken: string) =>
  ifThere<unknown>(
    "PUT",
    "/api/settings",
    { body: { writing_tone: tone } },
    accessToken,
    "Could not save that.",
  );
