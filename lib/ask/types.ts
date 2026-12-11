import type { ProvenanceKind } from "@/components/ui/Provenance";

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
  | { kind: "approval"; approval: AskApproval };

export interface AskAnswer {
  blocks: AskBlock[];
  followUps: string[];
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
