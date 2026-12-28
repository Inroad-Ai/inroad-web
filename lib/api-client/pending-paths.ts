/**
 * Endpoints the backend has shipped but schema.d.ts does not describe yet.
 * Delete this file, and the `ClientPaths` in client.ts, after the next
 * `pnpm generate-api-client`.
 */

import type { MatchRunResult, Person, PersonOutcome } from "@/lib/types";

import type { components, paths } from "./schema";

interface Json<T> {
  content: { "application/json": T };
}

/** The journeys a person can choose between at the end of onboarding. */
export type JourneyId = "job_seeker" | "founder" | "explore" | "meet_people" | "general";

export type PrefillRow = components["schemas"]["DraftRow"];
export type OnboardingDraft = components["schemas"]["OnboardingDraftOut"];
export type UnderstandResult = components["schemas"]["UnderstandOut"];
export type UnderstandRow = components["schemas"]["UnderstandRow"];

/** What the screens show of a goal. The API keeps a list of goals; the
 * onboarding and sign-in screens only need the first one's text and journey. */
export interface GoalOut {
  text: string | null;
  journey: JourneyId | null;
}

export interface HelperOut {
  offer: string;
  visible: boolean;
}

interface Detail {
  detail: string;
}

/** What the founder's reply helper writes. Nothing is stored or sent. */
export interface FounderReply {
  text: string;
  headline: string | null;
  wants: { ask: string; answer: string | null }[];
  greeting: string | null;
  lines: { text: string; basis: string | null }[];
  basis: {
    id: string;
    kind: "product" | "company" | "sent";
    title: string;
    detail: string;
    url: string | null;
  }[];
}

export interface FounderReplyIn {
  their_message: string;
  wish?: string | null;
  current_reply?: string | null;
}

interface PendingPaths {
  "/api/goals/{goal_id}/founder/outreach/{person_id}/reply": {
    post: {
      parameters: {
        query?: never;
        header?: never;
        path: { goal_id: string; person_id: string };
        cookie?: never;
      };
      requestBody: { content: { "application/json": FounderReplyIn } };
      responses: { 200: Json<FounderReply> };
    };
  };
  "/api/helpers/me": {
    get: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody?: never;
      responses: { 200: Json<HelperOut | null> };
    };
    put: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": HelperOut } };
      responses: { 200: Json<HelperOut> };
    };
  };
  "/api/companies/match": Omit<paths["/api/companies/match"], "get"> & {
    get: {
      parameters: { query?: { limit?: number }; header?: never; path?: never; cookie?: never };
      requestBody?: never;
      responses: { 200: Json<{ items: MatchRunResult[] }> };
    };
  };
  "/api/people/{person_id}/outcome": {
    post: {
      parameters: { query?: never; header?: never; path: { person_id: string }; cookie?: never };
      requestBody: { content: { "application/json": { outcome: PersonOutcome | null } } };
      responses: { 200: Json<Person> };
    };
  };
}

/** `paths` with the pending endpoints added; the match path already exists
 * there with `get?: never`, so it is rebuilt rather than intersected. */
export type ClientPaths = Omit<paths, keyof PendingPaths> & PendingPaths;
