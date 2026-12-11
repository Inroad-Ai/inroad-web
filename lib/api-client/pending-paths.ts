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

/** Backend contract for passwordless login, onboarding, goals and helpers. */
export type JourneyId = "job_seeker" | "founder" | "explore" | "meet_people";

export type PrefillSource = "public" | "connected" | "told" | "unknown";

export interface PrefillRow {
  key:
    | "company"
    | "role"
    | "location"
    | "linkedin"
    | "github"
    | "website"
    | "youtube"
    | "x"
    | "threads";
  value: string | null;
  source: PrefillSource;
}

export interface PrefillResult {
  status: "found" | "thin" | "nothing";
  name: string | null;
  city: string | null;
  rows: PrefillRow[];
}

export interface UnderstandRow {
  label: string;
  value: string;
  source: "told" | "inferred";
}

export interface UnderstandResult {
  about: UnderstandRow[];
  goal: UnderstandRow[];
  /** An inferred value that changes results; the user confirms or changes it. */
  confirm: { label: string; question: string; value: string } | null;
  meaning: string;
  suggested_journey: JourneyId;
}

export interface OnboardingDraft {
  step: number;
  rows: PrefillRow[];
  name: string | null;
  about: string;
  goal: string;
  journey: JourneyId | null;
}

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

interface PendingPaths {
  "/api/auth/magic-link": {
    post: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": { email: string; mode: "signup" | "login" } } };
      responses: { 200: Json<Detail & { status: "sent" | "exists" }> };
    };
  };
  "/api/auth/magic-link/verify": {
    post: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": { token: string } } };
      responses: { 200: Json<components["schemas"]["TokenPair"]> };
    };
  };
  "/api/onboarding/prefill": {
    post: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": { email: string } } };
      responses: { 200: Json<PrefillResult> };
    };
  };
  "/api/onboarding/understand": {
    post: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": { about: string; goal: string } } };
      responses: { 200: Json<UnderstandResult> };
    };
  };
  "/api/onboarding/draft": {
    get: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody?: never;
      responses: { 200: Json<OnboardingDraft | null> };
    };
    put: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": OnboardingDraft } };
      responses: { 200: Json<OnboardingDraft> };
    };
  };
  "/api/goals": {
    get: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody?: never;
      responses: { 200: Json<GoalOut> };
    };
    put: {
      parameters: { query?: never; header?: never; path?: never; cookie?: never };
      requestBody: { content: { "application/json": GoalOut } };
      responses: { 200: Json<GoalOut> };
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
