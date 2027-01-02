import type { ProvenanceKind } from "@/components/ui/Provenance";

import type { AskChart, AskDiagram, AskTable } from "./visuals";

export interface AskItem {
  title: string;
  sub: string;
  href: string;
  source?: ProvenanceKind;
}

export interface AskApproval {
  personId: string;
  personName: string;
  subject: string;
  preview: string;
}

export type AskBlock =
  | { kind: "text"; text: string; source?: ProvenanceKind }
  | { kind: "items"; items: AskItem[] }
  /** A multi-step request, shown as a plan the person runs or declines. */
  | { kind: "plan"; sentence: string }
  /** Something that would contact a person. It only ever opens the draft for review. */
  | { kind: "approval"; approval: AskApproval }
  /** A change Introlee proposes (a goal, a priority order, a fact to remember, starting work). */
  | { kind: "confirm"; confirm: AskConfirm }
  /** A project the agents started; the answer links to its page. */
  | { kind: "project"; projectId: string; name: string }
  /** A message the agents wrote; an approval below keeps it in Review. */
  | { kind: "draft"; subject: string; body: string; personName: string; company: string }
  | AskTable
  | AskChart
  | AskDiagram;

export interface AskConfirm {
  approvalId: string;
  title: string;
  detail: string;
  action: string;
  /** Set once the person answered, so the card shows the outcome instead of buttons. */
  decided?: "approve" | "reject" | "expired";
}

/** One tool call shown live in the answer: "Searching our company data…" then "Found 24". */
export interface AskToolStep {
  tool: string;
  label: string;
  detail: string;
  state: "running" | "done" | "failed";
  /** What a long tool did along the way, e.g. "Reading their website". */
  steps?: string[];
}

export interface AskAnswer {
  blocks: AskBlock[];
  followUps: string[];
  /** Live answers only: the tool timeline and the streamed text. */
  tools?: AskToolStep[];
  text?: string;
  streaming?: boolean;
  error?: string;
  /** A plan this answer started; the panel follows its missions live. */
  planId?: string;
}

export interface AskMessage {
  id: string;
  role: "user" | "assistant";
  text?: string;
  files?: string[];
  answer?: AskAnswer;
}

export interface AskThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: AskMessage[];
}
