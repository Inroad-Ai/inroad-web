/** The Conversations board and the call time: pure, so each rule is testable. */

import type { Conversation, MeetPerson } from "@/lib/api-client/meet-people";

import { conversationOf, isNotRelevant } from "./meet-people-view";

export type BoardColumn = Exclude<Conversation, "none">;

export const BOARD_COLUMNS: { id: BoardColumn; label: string; hint: string }[] = [
  { id: "written", label: "Written", hint: "Waits for you to send" },
  { id: "sent", label: "Sent", hint: "One reminder, never two" },
  { id: "answered", label: "Answered", hint: "Answer within a day" },
  { id: "call_booked", label: "Call booked", hint: "Get ready" },
  { id: "met", label: "Met", hint: "Keep your promises" },
];

export function boardOf(people: MeetPerson[]): Record<BoardColumn, MeetPerson[]> {
  const board: Record<BoardColumn, MeetPerson[]> = {
    written: [],
    sent: [],
    answered: [],
    call_booked: [],
    met: [],
  };
  for (const person of people) {
    if (isNotRelevant(person)) continue;
    const at = conversationOf(person);
    if (at !== "none") board[at].push(person);
  }
  const startOf = (person: MeetPerson) => Date.parse(person.meeting?.starts_at ?? "") || 0;
  board.call_booked.sort((a, b) => startOf(a) - startOf(b));
  return board;
}

const two = (n: number) => String(n).padStart(2, "0");

/** A saved UTC time as the value of a `datetime-local` box, in her own time. */
export function toLocalInput(iso: string | null | undefined): string {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}T${two(date.getHours())}:${two(date.getMinutes())}`;
}

/** What she typed, in her own time, as the UTC time the API stores. */
export function toUtc(local: string): string | null {
  if (!local) return null;
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export const timeZoneName = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || "your time zone";

/** True when a planned call's time is over, so the next step is saying how it went. */
export function callIsOver(
  meeting: { starts_at: string; duration_minutes: number },
  now = Date.now(),
): boolean {
  const start = new Date(meeting.starts_at).getTime();
  return !Number.isNaN(start) && start + meeting.duration_minutes * 60_000 <= now;
}

/** The year shows only when it is not this year. */
export function callTime(iso: string, now = new Date()): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" as const }),
        hour: "2-digit",
        minute: "2-digit",
      });
}

export const MAX_MESSAGE = 5000;
export const MAX_WISH = 300;
export const MAX_NOTES = 2000;

/** Gmail's compose window with the reply in it, when no thread is known. */
export function composeLink(to: string | null, body: string): string {
  const query = new URLSearchParams({ view: "cm", fs: "1", ...(to ? { to } : {}), body });
  return `https://mail.google.com/mail/?${query.toString()}`;
}
