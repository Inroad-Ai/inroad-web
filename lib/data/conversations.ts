/** The Conversations board and the call time: pure, so each rule is testable. */

import type { Conversation, Meeting, MeetPerson, Promised } from "@/lib/api-client/meet-people";

import { conversationOf, isNotRelevant } from "./meet-people-view";

export type BoardColumn = Exclude<Conversation, "none">;

export const BOARD_COLUMNS: { id: BoardColumn; label: string; hint: string; foot?: string }[] = [
  { id: "written", label: "Written", hint: "Waits for your yes" },
  {
    id: "sent",
    label: "Sent",
    hint: "One reminder, never two",
    foot: "Moves on when they write back",
  },
  {
    id: "answered",
    label: "Answered",
    hint: "Answer within a day",
    foot: "Moves on when a time is set",
  },
  {
    id: "call_booked",
    label: "Call booked",
    hint: "We prepare you",
    foot: "Moves on after you talked",
  },
  { id: "met", label: "Met", hint: "Keep your promises", foot: "Next: keep what you promised" },
];

export function boardOf<P extends MeetPerson>(people: P[]): Record<BoardColumn, P[]> {
  const board: Record<BoardColumn, P[]> = {
    written: [],
    sent: [],
    answered: [],
    call_booked: [],
    met: [],
  };
  for (const person of people) {
    if (isNotRelevant(person) || person.not_now) continue;
    const at = conversationOf(person);
    if (at !== "none") board[at].push(person);
  }
  const startOf = (person: P) => Date.parse(person.meeting?.starts_at ?? "") || 0;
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

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

/** Her own promises that are still open. A promise with no `by` is hers. */
export const owedBy = (meeting: Meeting | null | undefined): Promised[] =>
  (meeting?.promises ?? []).filter((promise) => !promise.done && promise.by !== "them");

/** True when the next step with this person is hers. */
export function needsYou(person: MeetPerson, column: BoardColumn, now = Date.now()): boolean {
  if (column === "sent") return false;
  if (column === "call_booked") return Boolean(person.meeting && callIsOver(person.meeting, now));
  if (column === "met") return owedBy(person.meeting).length > 0;
  // A written message waits for her yes before anything goes out.
  return true;
}

/** First names of the people she has something to do for today. */
export function needsToday(people: MeetPerson[], now = Date.now()): string[] {
  const board = boardOf(people);
  return BOARD_COLUMNS.flatMap(({ id }) =>
    board[id].filter((person) => needsYou(person, id, now)),
  ).map((person) => firstName(person.name));
}

export function headline(names: string[]): string {
  const [first, second, ...rest] = names;
  if (!first) return "Nobody needs you today";
  if (!second) return `${first} needs you today`;
  if (!rest.length) return `${first} and ${second} need you today`;
  return `${first}, ${second} and ${rest.length} more need you today`;
}

/** The one true line under a name: what they share, else who they are. */
export const cardLine = (person: MeetPerson): string =>
  person.common_ground?.[0]?.text || [person.title, person.org].filter(Boolean).join(", ");

/** Calendar days from now to the date, in her own time. Null when there is none. */
export function daysFromNow(iso: string | null | undefined, now = new Date()): number | null {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((midnight(date) - midnight(now)) / 86_400_000);
}

/** The small age at the foot of a card. Empty when the date is not known. */
export function cardAge(person: MeetPerson, column: BoardColumn, now = new Date()): string {
  const since = {
    written: null,
    sent: person.contacted_at,
    answered: person.answered_at,
    call_booked: person.meeting?.starts_at,
    met: person.meeting?.starts_at,
  }[column];
  const days = daysFromNow(since, now);
  if (days === null) return "";
  if (days === 0) return "Today";
  if (column === "call_booked" && days > 0) return days === 1 ? "Tomorrow" : `In ${days} days`;
  const ago = Math.abs(days);
  return ago === 1 ? "1 day" : `${ago} days`;
}

/** "24 Dec", with the year when it is not this year. */
export function shortDate(iso: string | null | undefined, now = new Date()): string {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" as const }),
  });
}

export interface Step {
  label: string;
  /** Null only for the next step, which has no date of its own. */
  date: string | null;
  iso?: string;
  next?: boolean;
}

/** What happened with a person, from saved dates only. A step with no date is left out. */
export function historySteps(person: MeetPerson, now = new Date()): Step[] {
  const met = person.meeting?.status === "done" ? person.meeting.starts_at : null;
  const dated: [string, string | null | undefined][] = [
    ["Found", person.found_at],
    ["Message sent", person.contacted_at],
    ["Answered", person.answered_at],
    ["Met", met],
  ];
  const steps: Step[] = dated.flatMap(([label, iso]) => {
    const date = shortDate(iso, now);
    return iso && date ? [{ label, date, iso }] : [];
  });
  const next = person.meeting?.next_step?.trim();
  if (next) steps.push({ label: next, date: null, next: true });
  return steps;
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const numberWord = (n: number): string => WORDS[n] ?? String(n);
export const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** The tile for how many are still to meet. Null when the number she wants is not known. */
export function stillToMeet(
  wanted: number | undefined,
  met: number,
): { title: string; text: string } | null {
  if (!wanted || met >= wanted) return null;
  return {
    title: `${capital(numberWord(wanted - met))} to go`,
    text: `You want to meet ${numberWord(wanted)} ${wanted === 1 ? "person" : "people"}`,
  };
}

/** The headline of one conversation, from where it stands. */
export function conversationTitle(person: MeetPerson): string {
  const first = firstName(person.name);
  return {
    none: `You have not written to ${first} yet`,
    written: `Your message to ${first} is not sent`,
    sent: `Waiting for ${first}`,
    answered: `${first} answered`,
    call_booked: `You have a call with ${first}`,
    met: `You met ${first}`,
  }[person.conversation];
}

const monthOf = (day: string, now: Date): string => {
  const date = new Date(`${day}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    month: "long",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" as const }),
  });
};

export const askAgainLine = (day: string | null | undefined, now = new Date()): string => {
  const month = day ? monthOf(day, now) : "";
  return month ? `Ask again in ${month}.` : "";
};

/** The people who said not now, soonest to ask again first, and the foot bar's words. */
export function notNowBar(
  people: MeetPerson[],
  now = new Date(),
): { people: MeetPerson[]; text: string } | null {
  const said = people
    .filter((person) => person.not_now && !isNotRelevant(person))
    .sort((a, b) =>
      (a.not_now?.ask_again_on ?? "9999").localeCompare(b.not_now?.ask_again_on ?? "9999"),
    );
  if (!said.length) return null;
  const again = askAgainLine(said[0]?.not_now?.ask_again_on, now);
  return { people: said, text: [`${said.length} said not now.`, again].filter(Boolean).join(" ") };
}

/** The months she can pick to ask again, starting with next month. */
export function monthChoices(now = new Date(), count = 12): { value: string; label: string }[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() + 1 + i, 1);
    const value = `${date.getFullYear()}-${two(date.getMonth() + 1)}-01`;
    return { value, label: date.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) };
  });
}

/** The first words of their answer, for a card. */
export function firstWords(text: string, max = 60): string {
  const line = text.trim().replace(/\s+/g, " ");
  if (line.length <= max) return line;
  const space = line.slice(0, max + 1).lastIndexOf(" ");
  return `${line.slice(0, space > 0 ? space : max)}...`;
}
