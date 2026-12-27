/**
 * Meet people fields and routes the API serves to the agreed contract but
 * schema.d.ts does not describe yet. Delete this file, and its use in
 * client.ts and meet-people.ts, after the next `pnpm generate-api-client`.
 */

import type { components } from "./schema";

interface Json<T> {
  content: { "application/json": T };
}

interface Body<T> {
  requestBody: { content: { "application/json": T } };
}

interface NoBody {
  requestBody?: never;
}

interface GoalOnly {
  parameters: { query?: never; header?: never; path: { goal_id: string }; cookie?: never };
}

interface PersonOnly {
  parameters: {
    query?: never;
    header?: never;
    path: { goal_id: string; person_id: string };
    cookie?: never;
  };
}

export type CommonGroundKind =
  "same_problem" | "same_place" | "same_school" | "same_work" | "you_can_help";

export interface CommonGround {
  kind: CommonGroundKind;
  yours: string;
  theirs: string;
  text: string;
}

export interface OpenToTalk {
  quote: string;
  source_url: string;
}

export type Conversation = "none" | "written" | "sent" | "answered" | "call_booked" | "met";

export interface Promised {
  text: string;
  done: boolean;
}

export interface MeetingPrep {
  aim: string;
  say: { text: string; source?: string | null }[];
  they_may_ask: { question: string; answer?: string | null }[];
  made_at: string;
}

export interface Meeting {
  id: string;
  person_id: string;
  starts_at: string;
  duration_minutes: number;
  place?: string | null;
  link?: string | null;
  status: "planned" | "done";
  prep?: MeetingPrep | null;
  notes?: string | null;
  promises?: Promised[];
  next_step?: string | null;
}

export interface MeetPersonExtra {
  common_ground?: CommonGround[];
  open_to_talk?: OpenToTalk | null;
  contact_url?: string | null;
  has_draft?: boolean;
  rank?: number | null;
  meeting?: Meeting | null;
  conversation?: Conversation;
}

type SchemaFitCheck = components["schemas"]["FitCheck"];
export type FitCheckOut = Omit<SchemaFitCheck, "criterion"> & {
  criterion: SchemaFitCheck["criterion"] | "subject";
};

export interface MeetingTime {
  starts_at: string;
  duration_minutes: number;
  place?: string | null;
  link?: string | null;
}

export interface MeetingOutcome {
  notes: string;
  promises: Promised[];
  next_step?: string | null;
}

export interface MeetingSummary {
  promises: string[];
  next_step: string | null;
}

export interface ConnectedPerson {
  person_id: string;
  name: string;
  title?: string | null;
  org?: string | null;
}

export interface Connections {
  groups: {
    kind: string;
    label: string;
    people: (ConnectedPerson & { text: string; yours: string; theirs: string })[];
  }[];
  paths: {
    to_person_id: string;
    to_name: string;
    via_person_id: string;
    via_name: string;
    text: string;
    source_url: string;
  }[];
  none: ConnectedPerson[];
}

export type IntroLength = "one_line" | "two_lines" | "half_minute";

export interface Introduction {
  one_line: string | null;
  two_lines: string | null;
  half_minute: string | null;
  edited: IntroLength[];
  made_at: string | null;
  facts_changed: boolean;
}

export type Weights = Record<
  "role" | "field" | "place" | "subject" | "open_to_talk" | "can_help",
  number
>;

export interface Choosing {
  weights: Weights;
  leave_out_titles: string[];
  defaults: Weights;
}

export interface MeetPendingPaths {
  "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting": {
    put: PersonOnly & Body<MeetingTime> & { responses: { 200: Json<Meeting> } };
    delete: PersonOnly & NoBody & { responses: { 204: { content?: never } } };
  };
  "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/prep": {
    post: PersonOnly & NoBody & { responses: { 200: Json<Meeting> } };
  };
  "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/summary": {
    post: PersonOnly & Body<{ notes: string }> & { responses: { 200: Json<MeetingSummary> } };
  };
  "/api/goals/{goal_id}/meet-people/people/{person_id}/meeting/outcome": {
    put: PersonOnly & Body<MeetingOutcome> & { responses: { 200: Json<Meeting> } };
  };
  "/api/goals/{goal_id}/meet-people/people/{person_id}/reply": {
    post: PersonOnly &
      Body<{ their_message: string; wish?: string }> & {
        responses: { 200: Json<{ text: string }> };
      };
  };
  "/api/goals/{goal_id}/meet-people/connections": {
    get: GoalOnly & NoBody & { responses: { 200: Json<Connections> } };
  };
  "/api/goals/{goal_id}/meet-people/introduction": {
    get: GoalOnly & NoBody & { responses: { 200: Json<Introduction> } };
    put: GoalOnly &
      Body<Partial<Record<IntroLength, string>>> & { responses: { 200: Json<Introduction> } };
  };
  "/api/goals/{goal_id}/meet-people/introduction/write": {
    post: {
      parameters: {
        query?: { replace?: boolean };
        header?: never;
        path: { goal_id: string };
        cookie?: never;
      };
    } & NoBody & { responses: { 200: Json<Introduction> } };
  };
  "/api/goals/{goal_id}/meet-people/choosing": {
    get: GoalOnly & NoBody & { responses: { 200: Json<Choosing> } };
    put: GoalOnly &
      Body<{ weights?: Weights; leave_out_titles?: string[] }> & {
        responses: { 200: Json<Choosing> };
      };
  };
}
