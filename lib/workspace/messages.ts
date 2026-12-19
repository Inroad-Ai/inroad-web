"use client";

import { useCallback, useMemo } from "react";

import { dataSource } from "@/lib/data/flags";
import { useLiveMessages } from "@/lib/data/threads";
import { loadState } from "@/lib/mock/store";

import { ALL_PEOPLE, personById } from "./fixtures";
import { useCurrentUser } from "./goals";
import {
  bounce,
  newDraft,
  type Suggestion,
  type Thread,
  type ThreadEvent,
} from "./messages-machine";
import { currentUserId, readUser, useUserState, writeUser } from "./store";
import type { Person, Sourced } from "./types";

export type Cadence = "Light" | "Standard" | "Aggressive";
export type Tone = "Warm" | "Direct" | "Formal";

export interface OutreachSettings {
  senderName: string;
  tone: Tone;
  cadence: Cadence;
  /** Hours in the recipient's time zone. */
  windowStart: number;
  windowEnd: number;
  perDay: number;
  signature: string;
  neverContact: string[];
}

/** Messages per person, first one included. */
export const CADENCE_MAX: Record<Cadence, number> = { Light: 2, Standard: 3, Aggressive: 4 };

export const DEFAULT_SETTINGS: OutreachSettings = {
  senderName: "",
  tone: "Warm",
  cadence: "Standard",
  windowStart: 9,
  windowEnd: 17,
  perDay: 20,
  signature: "",
  neverContact: [],
};

const SETTINGS_KEY = "msg:settings";
const THREADS_KEY = "msg:threads";
const NO_THREADS: Thread[] | null = null;

export function useOutreachSettings() {
  return useUserState<OutreachSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export function windowText(s: OutreachSettings): string {
  const h = (n: number) => `${String(n).padStart(2, "0")}:00`;
  return `weekdays ${h(s.windowStart)} to ${h(s.windowEnd)} in their time`;
}

function ev(daysAgo: number, text: string, tag: ThreadEvent["tag"] = "Observed"): ThreadEvent {
  return { id: `seed-${daysAgo}-${text.length}`, daysAgo, text, tag };
}

function seed(
  owner: string,
  p: {
    id: string;
    name: string;
    role: string;
    status: Thread["status"];
    subject: string;
    body: string;
    sources: Sourced[];
    sentDaysAgo?: number;
    events: ThreadEvent[];
    max?: number;
  },
): Thread {
  const sent = p.sentDaysAgo !== undefined;
  return {
    id: p.id,
    owner,
    personId: p.id,
    personName: p.name,
    personRole: p.role,
    status: p.status,
    subject: p.subject,
    body: p.body,
    sources: p.sources,
    asSent: sent ? [{ subject: p.subject, body: p.body, daysAgo: p.sentDaysAgo ?? 0 }] : [],
    sequence: { max: p.max ?? 5, sent: sent ? 1 : 0, active: p.status === "Sent" },
    followUp: false,
    events: p.events.map((e, i) => ({ ...e, id: `${p.id}-${i}` })),
  };
}

function seedsFor(email: string): Thread[] {
  if (email === "ayesha@greenlogistics.test") {
    return [
      seed(email, {
        id: "maya-reyes",
        name: "Maya Reyes",
        role: "Engineering manager, Ledgerline",
        status: "Follow-up due",
        subject: "Your note on moving ledger reconciliation off cron",
        body: "Hi Maya,\n\nI read your post on moving reconciliation off cron jobs. I spent four years doing the same at Green Logistics, with Kafka and Postgres, and I would value your view on how Ledgerline handles late events.\n\nWould you be open to a short conversation?\n\nAyesha",
        sources: [
          {
            text: "Maya posted about reconciliation on cron in the engineering blog.",
            source: "public",
            readDaysAgo: 9,
          },
          { text: "Your Kafka and Postgres work is on your profile.", source: "told" },
        ],
        sentDaysAgo: 6,
        events: [
          ev(8, "Draft written. Nothing has been sent."),
          ev(7, "Sent to review."),
          ev(6, "You approved it."),
          ev(6, "Sent."),
          ev(0, "No reply yet. A follow-up is due.", "Inferred"),
        ],
      }),
      seed(email, {
        id: "tomas-keller",
        name: "Tomas Keller",
        role: "Staff engineer, Northwind Labs",
        status: "Ready for review",
        subject: "Question about Northwind's route optimiser",
        body: "Hi Tomas,\n\nYour talk on batching route updates matches a problem I solved in Python at Green Logistics. I would like to ask how Northwind tests changes to the optimiser before they reach customers.\n\nWould you be open to a short conversation?\n\nAyesha",
        sources: [
          {
            text: "Tomas gave a talk on route update batching.",
            source: "public",
            readDaysAgo: 14,
          },
        ],
        events: [ev(1, "Draft written. Nothing has been sent."), ev(1, "Sent to review.")],
      }),
      seed(email, {
        id: "sara-bauer",
        name: "Sara Bauer",
        role: "Talent partner, Vellum Systems",
        status: "Replied",
        subject: "Backend roles at Vellum",
        body: "Hi Sara,\n\nI saw Vellum posted that they are hiring a senior backend engineer. My last role was leading a team of five on a Python and Postgres platform.\n\nCould I send you a short summary of that work?\n\nAyesha",
        sources: [
          {
            text: "Vellum posted that they are hiring for a senior backend engineer.",
            source: "verified",
            readDaysAgo: 8,
          },
        ],
        sentDaysAgo: 5,
        events: [
          ev(6, "Draft written. Nothing has been sent."),
          ev(5, "You approved it."),
          ev(5, "Sent."),
          ev(2, "They replied. Follow-ups stopped."),
        ],
      }),
    ];
  }
  if (email === "bilal@slotwise.test") {
    return [
      seed(email, {
        id: "saeed-dental",
        name: "Dr. Hana Saeed",
        role: "Owner, Saeed Dental",
        status: "Replied",
        subject: "Fewer missed appointments at Saeed Dental",
        body: "Hello Dr. Saeed,\n\nYour clinic lists WhatsApp as the way to book. Slotwise sends appointment reminders over WhatsApp and clinics tell us missed visits drop. May I show you how it works in ten minutes?\n\nBilal",
        sources: [
          {
            text: "The clinic lists WhatsApp as a booking channel.",
            source: "public",
            readDaysAgo: 10,
          },
        ],
        sentDaysAgo: 7,
        events: [
          ev(8, "Draft written. Nothing has been sent."),
          ev(7, "You approved it."),
          ev(7, "Sent."),
          ev(2, "They replied. Follow-ups stopped."),
        ],
      }),
      seed(email, {
        id: "marina-smile",
        name: "Rami A.",
        role: "Practice manager, Marina Smile",
        status: "Ready for review",
        subject: "Reminders for Marina Smile patients",
        body: "Hello Rami,\n\nMarina Smile has three chairs and a booking page with no reminder step. Slotwise adds WhatsApp reminders on top of your current calendar. Would it be useful if I sent a short example?\n\nBilal",
        sources: [
          {
            text: "The booking page has no reminder step.",
            source: "public",
            readDaysAgo: 6,
          },
        ],
        events: [ev(1, "Draft written. Nothing has been sent."), ev(1, "Sent to review.")],
      }),
      seed(email, {
        id: "jumeirah-family-dental",
        name: "Lina N.",
        role: "Clinic manager, Jumeirah Family Dental",
        status: "Sent",
        subject: "Appointment reminders for Jumeirah Family Dental",
        body: "Hello Lina,\n\nSlotwise sends WhatsApp appointment reminders for small clinics. May I send you a two-minute example for Jumeirah Family Dental?\n\nBilal",
        sources: [{ text: "The clinic is in Jumeirah.", source: "public", readDaysAgo: 8 }],
        sentDaysAgo: 3,
        events: [
          ev(4, "Draft written. Nothing has been sent."),
          ev(3, "You approved it."),
          ev(3, "Sent."),
        ],
      }),
      seed(email, {
        id: "palm-ortho",
        name: "Dr. Karim O.",
        role: "Owner, Palm Ortho",
        status: "Draft",
        subject: "Reminders for Palm Ortho",
        body: "Hello Dr. Karim,\n\n",
        sources: [{ text: "Palm Ortho runs two clinics.", source: "public", readDaysAgo: 5 }],
        events: [ev(0, "Draft written. Nothing has been sent.")],
      }),
    ];
  }
  return [];
}

export function currentEmail(): string {
  return loadState().users[currentUserId()]?.email ?? "";
}

/** Threads for the signed-in user from outside React. */
export function readThreadsNow(): Thread[] {
  return readUser<Thread[] | null>(THREADS_KEY, NO_THREADS) ?? seedsFor(currentEmail());
}
export function writeThreadsNow(list: Thread[]) {
  writeUser(THREADS_KEY, list);
}

/** The next person to try after a bounce: someone at the same company, then the same kind. */
export function nextPersonFor(t: Thread, all: Thread[]): Suggestion | undefined {
  const taken = new Set(all.map((x) => x.personId));
  const current = personById(t.personId);
  const free = ALL_PEOPLE.filter((p) => !taken.has(p.id));
  const pick =
    free.find((p) => current?.companyId && p.companyId === current.companyId) ??
    free.find((p) => current && p.kind === current.kind);
  if (!pick) return undefined;
  const why =
    pick.companyId && pick.companyId === current?.companyId
      ? `Works at the same company as ${t.personName}.`
      : (pick.why[0]?.text ?? pick.headline);
  return { personId: pick.id, name: pick.name, why };
}

export function buildDraft(
  person: Person,
  settings: OutreachSettings,
  fallbackSender: string,
): { subject: string; body: string; sources: Sourced[] } {
  const first = person.name.split(" ")[0];
  const sender = settings.senderName || fallbackSender || "";
  const lead = person.talksAbout[0]
    ? `I came across your work. ${person.talksAbout[0].text}`
    : `I came across your profile: ${person.headline}`;
  const close = settings.signature.trim() || sender;
  const body = `Hi ${first},\n\n${lead}\n\nI would value a short conversation about it. If now is not a good time, no problem at all.\n\n${close}`;
  return {
    subject: `A question about your work${person.companyName ? ` at ${person.companyName}` : ""}`,
    body,
    sources: person.why,
  };
}

/** Draft for the next person after a bounce, ready for review. */
export function applyBounce(list: Thread[], personId: string, owner: string): Thread[] {
  const target = list.find((t) => t.personId === personId);
  if (!target) return list;
  const next = nextPersonFor(target, list);
  const bounced = bounce(target, next);
  if (bounced === target) return list;
  const out = list.map((t) => (t === target ? bounced : t));
  const person = next ? personById(next.personId) : undefined;
  if (!person) return out;
  const settings = readUser<OutreachSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const d = buildDraft(person, settings, "");
  const draft = newDraft({
    owner,
    personId: person.id,
    personName: person.name,
    personRole: person.headline,
    subject: d.subject,
    body: d.body,
    sources: d.sources,
    maxMessages: CADENCE_MAX[settings.cadence],
  });
  return [
    ...out,
    {
      ...draft,
      status: "Ready for review",
      events: [
        ...draft.events,
        { id: `b-${person.id}`, daysAgo: 0, text: "Sent to review.", tag: "Observed" },
      ],
    },
  ];
}

/** The signed-in user's threads and the ways to change them. */
export function useMessages() {
  const { user, fullName } = useCurrentUser();
  const email = user?.email ?? "";
  const [stored, setStored] = useUserState<Thread[] | null>(THREADS_KEY, NO_THREADS);
  const [settings] = useOutreachSettings();
  const { threads: liveThreads, stats } = useLiveMessages();
  const live = dataSource("people") === "live";
  const threads = useMemo(
    () => (live ? liveThreads : (stored ?? seedsFor(email))),
    [live, liveThreads, stored, email],
  );

  const replaceAll = useCallback(
    (list: Thread[]) => {
      if (!live) setStored(list);
    },
    [live, setStored],
  );

  const update = useCallback(
    (personId: string, fn: (t: Thread) => Thread) => {
      if (!live) setStored(threads.map((t) => (t.personId === personId ? fn(t) : t)));
    },
    [live, setStored, threads],
  );

  const add = useCallback(
    (t: Thread) => {
      if (!live) setStored([...threads.filter((x) => x.personId !== t.personId), t]);
    },
    [live, setStored, threads],
  );

  const bounceThread = useCallback(
    (personId: string) => {
      if (!live) setStored(applyBounce(threads, personId, email));
    },
    [live, setStored, threads, email],
  );

  return {
    threads,
    stats,
    settings,
    email,
    senderName: settings.senderName || fullName,
    maxMessages: CADENCE_MAX[settings.cadence],
    byPerson: (id: string) => threads.find((t) => t.personId === id),
    update,
    add,
    replaceAll,
    bounceThread,
  };
}
