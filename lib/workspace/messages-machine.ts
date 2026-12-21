import type { MessageStatus, Sourced } from "./types";

/** Pure state machine for a message thread. No React, no storage, no clock. */

export type EventTag = "Observed" | "Inferred";

export interface ThreadEvent {
  id: string;
  /** Days before today. */
  daysAgo: number;
  text: string;
  tag: EventTag;
}

export interface Suggestion {
  personId: string;
  name: string;
  why: string;
}

export interface Thread {
  id: string;
  /** Email of the user who owns it. */
  owner: string;
  personId: string;
  personName: string;
  personRole: string;
  status: MessageStatus;
  subject: string;
  body: string;
  /** Where the facts used in the draft were read. */
  sources: Sourced[];
  /** Exactly what went out, kept as it was sent. */
  asSent: { subject: string; body: string; daysAgo: number }[];
  /** Messages in the sequence including the first. */
  sequence: { max: number; sent: number; active: boolean };
  /** True while the current draft is a follow-up rather than the first message. */
  followUp: boolean;
  events: ThreadEvent[];
  suggestion?: Suggestion;
  recipient?: string;
  /** When the next email in the thread goes out, if one is scheduled. */
  scheduledFor?: string;
  /** Why a scheduled send did not go, or why its time moved. */
  sendError?: string;
  /** The Gmail thread of the first email sent, to open the conversation there. */
  gmailThreadId?: string;
  /** When the last email went out. */
  lastSentAt?: string;
}

const LIVE: MessageStatus[] = ["Draft", "Ready for review", "Approved"];

let counter = 0;
const eid = () => `e${Date.now().toString(36)}${(counter++).toString(36)}`;

function log(t: Thread, text: string, tag: EventTag, daysAgo = 0): ThreadEvent[] {
  return [...t.events, { id: eid(), daysAgo, text, tag }];
}

export function newDraft(input: {
  owner: string;
  personId: string;
  personName: string;
  personRole: string;
  subject: string;
  body: string;
  sources: Sourced[];
  maxMessages: number;
  recipient?: string;
}): Thread {
  const t: Thread = {
    id: input.personId,
    owner: input.owner,
    personId: input.personId,
    personName: input.personName,
    personRole: input.personRole,
    status: "Draft",
    subject: input.subject,
    body: input.body,
    sources: input.sources,
    asSent: [],
    sequence: { max: input.maxMessages, sent: 0, active: false },
    followUp: false,
    events: [],
    recipient: input.recipient,
  };
  return { ...t, events: log(t, "Draft written. Nothing has been sent.", "Observed") };
}

export function isLive(t: Thread): boolean {
  return LIVE.includes(t.status);
}

/** The user can change the words while it is still theirs. Editing an approved message cancels the approval. */
export function edit(t: Thread, next: { subject: string; body: string }): Thread {
  if (!isLive(t)) return t;
  const status: MessageStatus = t.status === "Approved" ? "Ready for review" : t.status;
  const note =
    t.status === "Approved" ? "Edited after approval. It needs approving again." : "Draft edited.";
  return { ...t, ...next, status, events: log(t, note, "Observed") };
}

export function canSubmit(t: Thread): boolean {
  return t.status === "Draft" && t.body.trim().length > 0 && t.subject.trim().length > 0;
}

export function submitForReview(t: Thread): Thread {
  if (!canSubmit(t)) return t;
  return { ...t, status: "Ready for review", events: log(t, "Sent to review.", "Observed") };
}

export function approve(t: Thread): Thread {
  if (t.status !== "Ready for review") return t;
  return { ...t, status: "Approved", events: log(t, "You approved it.", "Observed") };
}

/** Skip or reject: back to a draft the user can rework. */
export function reject(t: Thread): Thread {
  if (t.status !== "Ready for review" && t.status !== "Approved") return t;
  return { ...t, status: "Draft", events: log(t, "Skipped. Back in drafts.", "Observed") };
}

/** Only an approved message can go. */
export function canSend(t: Thread): boolean {
  return t.status === "Approved";
}

export function send(t: Thread): Thread {
  if (!canSend(t)) return t;
  const sent = t.sequence.sent + 1;
  return {
    ...t,
    status: "Sent",
    followUp: false,
    sequence: { ...t.sequence, sent, active: sent < t.sequence.max },
    asSent: [...t.asSent, { subject: t.subject, body: t.body, daysAgo: 0 }],
    events: log(t, sent === 1 ? "Sent." : `Follow-up ${sent - 1} sent.`, "Observed"),
  };
}

/** A follow-up is only due while the sequence is running and nothing came back. */
export function markFollowUpDue(t: Thread): Thread {
  if (t.status !== "Sent" || !t.sequence.active) return t;
  return {
    ...t,
    status: "Follow-up due",
    events: log(t, "No reply yet. A follow-up is due.", "Inferred"),
  };
}

/** Review follow-up: a new draft that still needs approval before it sends. */
export function draftFollowUp(t: Thread, next: { subject: string; body: string }): Thread {
  if (t.status !== "Follow-up due") return t;
  return {
    ...t,
    ...next,
    status: "Ready for review",
    followUp: true,
    events: log(t, "Follow-up drafted for your review.", "Observed"),
  };
}

function hasBeenSent(t: Thread): boolean {
  return t.sequence.sent > 0;
}

/** A reply stops the sequence and discards any follow-up waiting to go. */
export function reply(t: Thread): Thread {
  if (!hasBeenSent(t) || t.status === "Replied" || t.status === "Bounced") return t;
  return {
    ...t,
    status: "Replied",
    followUp: false,
    sequence: { ...t.sequence, active: false },
    events: log(t, "They replied. Follow-ups stopped.", "Observed"),
  };
}

/** A bounce marks the address bounced, stops, and records the next person to try. */
export function bounce(t: Thread, next?: Suggestion): Thread {
  if (!hasBeenSent(t) || t.status === "Replied" || t.status === "Bounced") return t;
  return {
    ...t,
    status: "Bounced",
    followUp: false,
    sequence: { ...t.sequence, active: false },
    suggestion: next,
    events: log(
      t,
      next
        ? `The email bounced. We suggest ${next.name} instead.`
        : "The email bounced. We found no one else to suggest yet.",
      "Observed",
    ),
  };
}

export function stop(t: Thread): Thread {
  if (t.status === "Replied" || t.status === "Bounced" || t.status === "Stopped") return t;
  return {
    ...t,
    status: "Stopped",
    followUp: false,
    sequence: { ...t.sequence, active: false },
    events: log(t, "You stopped the sequence.", "Observed"),
  };
}

export function markNoReply(t: Thread): Thread {
  if (t.status !== "Sent" && t.status !== "Follow-up due") return t;
  return {
    ...t,
    status: "Stopped",
    followUp: false,
    sequence: { ...t.sequence, active: false },
    events: log(t, "You marked it as no reply. Follow-ups stopped.", "Observed"),
  };
}

/** A reply the user writes after the other person answered. Sending it is the approval. */
export function logOwnReply(t: Thread, text: string): Thread {
  if (t.status !== "Replied") return t;
  return {
    ...t,
    asSent: [...t.asSent, { subject: `Re: ${t.subject}`, body: text, daysAgo: 0 }],
    events: log(t, "You sent your reply.", "Observed"),
  };
}

export type ThreadFilter = "All" | "Needs you" | "Scheduled" | "Sent" | "Replied";

export function matchesFilter(t: Thread, f: ThreadFilter): boolean {
  switch (f) {
    case "All":
      return true;
    case "Replied":
      return t.status === "Replied";
    case "Scheduled":
      return t.status === "Scheduled";
    case "Sent":
      return t.sequence.sent > 0;
    case "Needs you":
      return (
        t.status === "Draft" ||
        t.status === "Ready for review" ||
        t.status === "Approved" ||
        t.status === "Follow-up due" ||
        t.status === "Bounced"
      );
  }
}

export const STATUS_ORDER: MessageStatus[] = [
  "Replied",
  "Follow-up due",
  "Bounced",
  "Ready for review",
  "Approved",
  "Draft",
  "Scheduled",
  "Sent",
  "Stopped",
];

export function sortThreads(list: Thread[]): Thread[] {
  return [...list].sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
}
