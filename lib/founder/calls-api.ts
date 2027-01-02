/** The founder's calls with customers. Hand-written types until schema.d.ts is
 * regenerated; they mirror inroad-api's pipelines/founder_customers/schemas/calls.py. */

import type { Client } from "openapi-fetch";

import { apiClient, authHeaders, unwrap } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";

type Schemas = components["schemas"];

export type Meeting = Schemas["Meeting"];
export type MeetingIn = Schemas["MeetingIn"];
export type OutcomeIn = Schemas["OutcomeIn"];
export type PrepIn = Schemas["PrepIn"];
export type Summary = Schemas["Summary"];
export type FounderLearnt = Schemas["FounderLearnt"];
export type DealResult = "won" | "not_yet" | "no";
export type StepKey = "found" | "sent" | "answered" | "call" | "won";

export interface FounderCall {
  person_id: string;
  product_id: string;
  product_name: string;
  company: string;
  website: string | null;
  why: string;
  name: string;
  title: string | null;
  email: string | null;
  named_buyer: boolean;
  proofs: { quote: string; url: string; date?: string | null }[];
  meeting: Meeting | null;
  deal: {
    result: DealResult;
    agreed: string | null;
    lost_reason?: string | null;
    decided_at: string;
  } | null;
  timeline: { key: StepKey; at: string; detail: string | null }[];
  messages_sent: number;
  days_to_yes: number | null;
  customer_number: number | null;
  similar_count: number;
  /** Only once they said yes. */
  learnt?: FounderLearnt | null;
}

/** A customer with a booked call or a decision, for the deals board. */
export interface FounderCallSummary {
  person_id: string;
  starts_at: string | null;
  meeting_status: "planned" | "done" | null;
  result: DealResult | null;
  lost_reason?: string | null;
}

interface Json<T> {
  content: { "application/json": T };
}
interface Path {
  path: { goal_id: string; person_id: string };
  query?: never;
  header?: never;
  cookie?: never;
}
type Op<Out> = { parameters: Path; responses: { 200: Json<Out> } };
type Send<Out, In> = Op<Out> & { requestBody: { content: { "application/json": In } } };
type Empty = { parameters: Path; responses: { 204: { content?: never } } };

interface CallPaths {
  "/api/goals/{goal_id}/founder/calls": {
    get: {
      parameters: { path: { goal_id: string }; query?: never; header?: never; cookie?: never };
      responses: { 200: Json<FounderCallSummary[]> };
    };
  };
  "/api/goals/{goal_id}/founder/customers/{person_id}/call": { get: Op<FounderCall> };
  "/api/goals/{goal_id}/founder/customers/{person_id}/meeting": {
    put: Send<Meeting, MeetingIn>;
    delete: Empty;
  };
  "/api/goals/{goal_id}/founder/customers/{person_id}/meeting/prep": {
    post: Op<Meeting>;
    put: Send<Meeting, PrepIn>;
  };
  "/api/goals/{goal_id}/founder/customers/{person_id}/meeting/summary": {
    post: Send<Summary, { notes: string }>;
  };
  "/api/goals/{goal_id}/founder/customers/{person_id}/meeting/outcome": {
    put: Send<Meeting, OutcomeIn>;
  };
  "/api/goals/{goal_id}/founder/customers/{person_id}/result": {
    put: Send<FounderCall, { result: DealResult; agreed: string | null; reason?: string | null }>;
    delete: Empty;
  };
}

// The same client, transport and errors as everything else.
const client = apiClient as unknown as Client<CallPaths>;
const BASE = "/api/goals/{goal_id}/founder/customers/{person_id}" as const;
const UNREACHABLE = "Could not reach Introlee. Check your connection and try again.";

const on = (goalId: string, personId: string, token: string) => ({
  params: { path: { goal_id: goalId, person_id: personId } },
  headers: authHeaders(token),
});

export async function fetchCalls(goalId: string, token: string, signal?: AbortSignal) {
  const result = await client.GET("/api/goals/{goal_id}/founder/calls", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(token),
    signal,
  });
  return unwrap(result, UNREACHABLE) as FounderCallSummary[];
}

/** `id` is the customer's person id or the id of the saved company. */
export async function fetchCall(goalId: string, id: string, token: string, signal?: AbortSignal) {
  const result = await client.GET(`${BASE}/call`, { ...on(goalId, id, token), signal });
  return unwrap(result, UNREACHABLE) as FounderCall;
}

export async function putMeeting(goalId: string, id: string, body: MeetingIn, token: string) {
  const result = await client.PUT(`${BASE}/meeting`, { ...on(goalId, id, token), body });
  return unwrap(result, UNREACHABLE) as Meeting;
}

export async function deleteMeeting(goalId: string, id: string, token: string) {
  const result = await client.DELETE(`${BASE}/meeting`, on(goalId, id, token));
  if (result.error) unwrap(result, UNREACHABLE);
}

export async function postPrep(goalId: string, id: string, token: string) {
  const result = await client.POST(`${BASE}/meeting/prep`, on(goalId, id, token));
  return unwrap(result, UNREACHABLE) as Meeting;
}

export async function putPrep(goalId: string, id: string, body: PrepIn, token: string) {
  const result = await client.PUT(`${BASE}/meeting/prep`, { ...on(goalId, id, token), body });
  return unwrap(result, UNREACHABLE) as Meeting;
}

export async function postSummary(goalId: string, id: string, notes: string, token: string) {
  const result = await client.POST(`${BASE}/meeting/summary`, {
    ...on(goalId, id, token),
    body: { notes },
  });
  return unwrap(result, UNREACHABLE) as Summary;
}

export async function putOutcome(goalId: string, id: string, body: OutcomeIn, token: string) {
  const result = await client.PUT(`${BASE}/meeting/outcome`, { ...on(goalId, id, token), body });
  return unwrap(result, UNREACHABLE) as Meeting;
}

export async function putResult(
  goalId: string,
  id: string,
  result: DealResult,
  agreed: string | null,
  token: string,
  reason?: string,
) {
  const response = await client.PUT(`${BASE}/result`, {
    ...on(goalId, id, token),
    body: { result, agreed, reason },
  });
  return unwrap(response, UNREACHABLE) as FounderCall;
}

export async function deleteResult(goalId: string, id: string, token: string) {
  const result = await client.DELETE(`${BASE}/result`, on(goalId, id, token));
  if (result.error) unwrap(result, UNREACHABLE);
}
