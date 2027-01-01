/** Before and after a call: the calendar file, the date tile and what to do next. */

import type {
  CheckItem,
  Meeting,
  MeetingSummary,
  MeetPerson,
  Promised,
  Remembered,
} from "@/lib/api-client/meet-people";

import { capital, daysFromNow, firstName, numberWord, owedBy, shortDate } from "./conversations";

const stamp = (date: Date): string => date.toISOString().replace(/[-:]|\.\d{3}/g, "");

const escapeText = (text: string): string =>
  text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");

/** A calendar line is at most 75 bytes; longer ones go on, after a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      out += "\r\n ";
      size = 1;
    }
    out += char;
    size += bytes;
  }
  return out;
}

/** The call as a calendar file, in UTC. Null when its time cannot be read. */
export function calendarFile(name: string, meeting: Meeting, now = new Date()): string | null {
  const start = new Date(meeting.starts_at);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + meeting.duration_minutes * 60_000);
  const notes = [
    meeting.prep?.aim ? `Your aim: ${meeting.prep.aim}` : "",
    ...(meeting.prep?.say ?? []).map((line, i) => `${i + 1}. ${line.text}`),
    meeting.link ?? "",
  ].filter(Boolean);
  const place = meeting.place || meeting.link;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IntroLee//Meet people//EN",
    "BEGIN:VEVENT",
    `UID:${meeting.id}@inroad`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(`Call with ${name}`)}`,
    ...(place ? [`LOCATION:${escapeText(place)}`] : []),
    ...(notes.length ? [`DESCRIPTION:${escapeText(notes.join("\n"))}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

/** Month, day and weekday for the date tile. Null when the time cannot be read. */
export function dateTile(iso: string): { month: string; day: string; weekday: string } | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return {
    month: date.toLocaleDateString("en-GB", { month: "short" }),
    day: String(date.getDate()),
    weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
  };
}

export function clockTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

/** "30 December", with the year when it is not this year. */
export function longDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" as const }),
  });
}

/** The line under "You met {name}". */
export function metLine(
  meeting: Meeting,
  met: number,
  wanted: number | undefined,
  now = new Date(),
): string {
  const date = longDate(meeting.starts_at, now);
  const when = [date, `${meeting.duration_minutes} minutes`].filter(Boolean).join(", ");
  const count = wanted && met ? ` You are ${numberWord(met)} of ${numberWord(wanted)}.` : "";
  return `${when}.${count}`;
}

export const thingsTitle = (count: number): string =>
  count === 1 ? "Say this one thing" : `Say these ${numberWord(count)} things`;

export const readyLine = (list: CheckItem[] | undefined): string =>
  list?.length
    ? `${list.filter((item) => item.done).length} of ${list.length} ${list.length === 1 ? "thing" : "things"} ready`
    : "";

export interface Todo {
  key: string;
  icon: "link" | "arrow" | "users";
  title: string;
  detail: string;
  href: string;
  action: string;
}

/** A promise said as something to do now. "Send the notes" can take the name;
 * anything else is quoted under a line that always reads right. */
function promiseTodo(promise: Promised, first: string, now: Date) {
  const text = promise.text.trim();
  const [, article, rest] = /^send (the|a|an|my|our) (.+?)\.?$/i.exec(text) ?? [];
  const named = rest?.toLowerCase().includes(first.toLowerCase());
  if (!article || !rest || named || /\b(to|them|him|her)\b/i.test(rest)) {
    return { title: `Keep your promise to ${first}`, detail: text };
  }
  const due = dueLine(promise, now);
  return {
    title: `Send ${first} ${article.toLowerCase()} ${rest}`,
    detail: due.late ? due.text : "You promised",
  };
}

/** What is left to do after a call: her open promises, the next step, more people. */
export function whatToDo(
  person: MeetPerson,
  met: number,
  wanted: number | undefined,
  now = new Date(),
): Todo[] {
  const base = `/conversations/${person.id}`;
  const first = firstName(person.name);
  const todos: Todo[] = owedBy(person.meeting).map((promise, i) => ({
    key: `owed-${i}`,
    icon: "link",
    ...promiseTodo(promise, first, now),
    href: base,
    action: `Write to ${first}`,
  }));
  const next = person.meeting?.next_step?.trim();
  if (next) {
    todos.push({
      key: "next",
      icon: "arrow",
      title: next,
      detail: "Your next step",
      href: base,
      action: "Open the conversation",
    });
  }
  if (wanted && met < wanted) {
    const more = wanted - met;
    todos.push({
      key: "more",
      icon: "users",
      title: `Meet ${numberWord(more)} more`,
      detail: `You want to meet ${numberWord(wanted)} ${wanted === 1 ? "person" : "people"}`,
      href: "/contacts",
      action: "See who is next",
    });
  }
  return todos;
}

export interface Summarised {
  promises: Promised[];
  next_step: string | null;
  quote: string | null;
  remember: Remembered[];
}

/** The suggested summary as this screen uses it: every promise still open. */
export function readSummary(data: MeetingSummary): Summarised {
  return {
    promises: (data.promises ?? []).map((item) => ({ ...item, done: false })),
    next_step: data.next_step ?? null,
    quote: data.quote ?? null,
    remember: data.remember ?? [],
  };
}

/** What is sent when the outcome is saved. Everything goes back as it stands: the
 * API resets a promise's maker and day, and keeps a quote or a thing to remember
 * that is left out. */
export function outcomeBody(draft: {
  notes: string;
  promises: Promised[];
  nextStep: string;
  quote: string | null | undefined;
  remember: Remembered[] | undefined;
}) {
  const notes = draft.notes.trim();
  return {
    notes,
    promises: draft.promises
      .map(({ text, done, by, due }) => ({ text: text.trim(), done, by, due: due ?? null }))
      .filter((promise) => promise.text),
    next_step: draft.nextStep.trim() || null,
    // The API keeps their words only while the notes still hold them.
    quote: draft.quote ?? null,
    remember: draft.remember ?? [],
  };
}

/** A promise's state in words: late, due soon, or just open. */
export function dueLine(promise: Promised, now = new Date()): { text: string; late: boolean } {
  if (promise.done) return { text: "Done", late: false };
  // A day without a time is read at noon, so no time zone moves it.
  const iso = promise.due ? `${promise.due}T12:00:00` : null;
  const days = daysFromNow(iso, now);
  if (!iso || days === null) return { text: "Open", late: false };
  if (days < 0) {
    const late = -days;
    return { text: `${capital(numberWord(late))} ${late === 1 ? "day" : "days"} late`, late: true };
  }
  if (days === 0) return { text: "Due today", late: false };
  if (days === 1) return { text: "Due tomorrow", late: false };
  const when =
    days < 7 ? new Date(iso).toLocaleDateString("en-GB", { weekday: "long" }) : shortDate(iso, now);
  return { text: `Due ${when}`, late: false };
}
