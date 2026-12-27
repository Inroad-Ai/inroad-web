/** Call and conversation fields the API is adding, not in schema.d.ts yet. Every
 * new field is optional. Fold into meet-people.ts after the next
 * `pnpm generate-api-client`. */

import { ApiError, apiClient, authHeaders, unwrap } from "./client";
import type { Choosing, Meeting, MeetPerson } from "./meet-people";

export type CallPromise = NonNullable<Meeting["promises"]>[number] & {
  by?: "you" | "them";
  /** A day, as YYYY-MM-DD. */
  due?: string | null;
};
export type SavedAnswer = { their_text: string; received_at: string; draft: string | null };
export type NotNow = { since: string; ask_again_on: string | null };
export type CheckItem = { text: string; done: boolean };
export type Remembered = { title: string; detail?: string | null };

type Prep = NonNullable<Meeting["prep"]>;
type Question = NonNullable<Prep["they_may_ask"]>[number] & { source?: string | null };

export type CallPrep = Omit<Prep, "they_may_ask"> & {
  checklist?: CheckItem[];
  they_may_ask?: Question[];
};

export type CallMeeting = Omit<Meeting, "prep" | "promises"> & {
  prep?: CallPrep | null;
  promises?: CallPromise[];
  quote?: string | null;
  remember?: Remembered[];
};

export type CallPerson = Omit<MeetPerson, "meeting"> & {
  meeting?: CallMeeting | null;
  found_at?: string | null;
  contacted_at?: string | null;
  answered_at?: string | null;
  /** Absent while the API does not keep answers; null when none is saved. */
  answer?: SavedAnswer | null;
  /** Absent while the API does not know "not now"; null when not set. */
  not_now?: NotNow | null;
};

export type CallChoosing = Choosing & { people_to_meet?: number };

type Put = (
  path: "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/prep",
  init: {
    params: { path: { goal_id: string; person_id: string } };
    body: { aim?: string; checklist?: CheckItem[] };
    headers: Record<string, string>;
  },
) => Promise<{ data?: Meeting; error?: unknown; response: Response }>;

export async function putMeetingPrep(
  goalId: string,
  personId: string,
  changes: { aim?: string; checklist?: CheckItem[] },
  accessToken: string,
): Promise<void> {
  const put = apiClient.PUT as unknown as Put;
  const result = await put("/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/prep", {
    params: { path: { goal_id: goalId, person_id: personId } },
    body: changes,
    headers: authHeaders(accessToken),
  });
  unwrap(result, "Could not save that.");
}

type Call = (
  path: string,
  init: {
    params: { path: { goal_id: string; person_id: string } };
    body?: object;
    headers: Record<string, string>;
  },
) => Promise<{ data?: unknown; error?: unknown; response: Response }>;

/** PUT or DELETE one of a person's saved states. */
export async function changePerson(
  method: "PUT" | "DELETE",
  route: "answer" | "not-now",
  goalId: string,
  personId: string,
  accessToken: string,
  body?: object,
): Promise<void> {
  const call = apiClient[method] as unknown as Call;
  const result = await call(`/api/goals/{goal_id}/meet-people/people/{person_id}/${route}`, {
    params: { path: { goal_id: goalId, person_id: personId } },
    ...(body ? { body } : {}),
    headers: authHeaders(accessToken),
  });
  if (result.response.status !== 204) unwrap(result, "Could not save that.");
}

/** True when the API does not have the route yet, so its action is hidden. */
export const notBuilt = (caught: unknown): boolean =>
  caught instanceof ApiError && caught.status === 404;
