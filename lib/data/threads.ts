"use client";

import { useMemo } from "react";

import { fetchMessages, type MessageThreadRow } from "@/lib/api-client/client";
import { newDraft, type Thread } from "@/lib/workspace/messages-machine";
import type { MessageStatus } from "@/lib/workspace/types";

import { usePeople } from "./people";
import { useLive } from "./use-live";

const NONE: Thread[] = [];
const DAY_MS = 86_400_000;

export interface MessageStats {
  sentLast24h: number;
  scheduled: number;
}

function statusOf(row: MessageThreadRow, sentLast: boolean, scheduled: boolean): MessageStatus {
  if (row.outcome === "bounced") return "Bounced";
  if (row.stage === "replied") return "Replied";
  if (row.stage === "closed") return "Stopped";
  if (scheduled) return "Scheduled";
  return sentLast ? "Sent" : "Draft";
}

function daysSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / DAY_MS));
}

function threadFrom(row: MessageThreadRow, why: Thread["sources"]): Thread | null {
  const emails = [...row.emails].sort((a, b) => a.sequence_index - b.sequence_index);
  const current = emails[emails.length - 1];
  if (!current) return null;
  const sent = emails.filter((e) => e.sent_at);
  const waiting = emails.find((e) => !e.sent_at && e.scheduled_for);
  const base = newDraft({
    owner: "",
    personId: row.person_id,
    personName: row.person_name,
    personRole: row.person_title ?? row.company_name ?? "",
    subject: current.subject ?? "",
    body: current.body,
    sources: why,
    maxMessages: Math.max(3, emails.length),
    recipient: row.person_email ?? undefined,
  });
  const asSent = sent.map((e) => ({
    subject: e.subject ?? "",
    body: e.body,
    daysAgo: daysSince(e.sent_at as string),
  }));
  const lastSent = sent[sent.length - 1];
  const events = [
    ...(lastSent
      ? [
          {
            id: `sent-${row.person_id}`,
            daysAgo: daysSince(lastSent.sent_at as string),
            text: "Sent.",
            tag: "Observed" as const,
          },
        ]
      : base.events),
    ...(waiting?.scheduled_for
      ? [
          {
            id: `later-${row.person_id}`,
            daysAgo: 0,
            text: `Goes out ${new Date(waiting.scheduled_for).toLocaleString()}.`,
            tag: "Observed" as const,
          },
        ]
      : []),
  ];
  return {
    ...base,
    status: statusOf(row, Boolean(current.sent_at), Boolean(waiting)),
    asSent,
    sequence: { max: base.sequence.max, sent: sent.length, active: sent.length > 0 },
    events,
    scheduledFor: waiting?.scheduled_for ?? undefined,
    sendError: emails.find((e) => e.send_error)?.send_error ?? undefined,
    gmailThreadId: sent.find((e) => e.gmail_thread_id)?.gmail_thread_id ?? undefined,
    lastSentAt: lastSent?.sent_at ?? undefined,
  };
}

/** Threads for everyone the user has written to in this goal, read in one call. */
export function useLiveMessages(): { threads: Thread[]; stats: MessageStats | null } {
  const people = usePeople();
  const state = useLive((token, signal) => fetchMessages(token, signal), "threads", true, {
    shared: true,
  });
  const sources = useMemo(() => {
    const byId = new Map<string, Thread["sources"]>();
    if (people.status === "ready") people.data.forEach((p) => byId.set(p.id, p.why));
    return byId;
  }, [people]);
  return useMemo(() => {
    if (state.status !== "ready") return { threads: NONE, stats: null };
    const threads = state.data.items
      .map((row) => threadFrom(row, sources.get(row.person_id) ?? []))
      .filter((t): t is Thread => t !== null);
    return {
      threads,
      stats: { sentLast24h: state.data.sent_last_24h, scheduled: state.data.scheduled },
    };
  }, [state, sources]);
}

export function useLiveThreads(): Thread[] {
  return useLiveMessages().threads;
}
