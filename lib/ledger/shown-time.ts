import { clockIn, zoneOf } from "./rules-clock";
import type { HistoryEntry } from "./types";

const HOUR = 3_600_000;
/** The ready examples were written down in Karachi, 5 hours ahead, on Monday 4 January 2027. */
const WRITTEN_AHEAD = 5 * HOUR;
const TODAY = "4 Jan";
const YESTERDAY = "3 Jan";

const PAST =
  /(?:\b(today|yesterday|\d{1,2} (?:Dec|Jan))(,? (?:at )?)|(?<!tomorrow )\b(at )|^)(\d\d:\d\d)\b/i;
const MOMENT = /^\d{4}-\d\d-\d\dT/;
/** Entries of the person carry the moment they were made in their id. */
const MADE_AT = /^(?:all-)?you-(\d{13})-\d+$/;

const dateOf = (day: string): string => {
  if (/^yesterday$/i.test(day)) return YESTERDAY;
  return /^\d/.test(day) ? day : TODAY;
};

function momentOf(date: string, clock: string): Date {
  const [day = "", month = ""] = date.split(" ");
  const [hours = 0, minutes = 0] = clock.split(":").map(Number);
  const start = month === "Dec" ? Date.UTC(2026, 11, Number(day)) : Date.UTC(2027, 0, Number(day));
  return new Date(start + hours * HOUR + minutes * 60_000 - WRITTEN_AHEAD);
}

const dayIn = (city: string, moment: Date): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: zoneOf(city),
  }).formatToParts(moment);
  const read = (type: "day" | "month") => parts.find((part) => part.type === type)?.value ?? "";
  return `${read("day")} ${read("month")}`;
};

const DAY_WORDS: Record<string, string> = { [TODAY]: "Today", [YESTERDAY]: "Yesterday" };

/**
 * The first past time in a text, in the time of the chosen city: "answered at 08:02" is
 * "answered at 03:02" in London. A time that falls on another day there says so.
 */
export function shownTime(text: string, city: string): string {
  if (MOMENT.test(text)) return `today at ${clockIn(city, new Date(text))}`;
  return text.replace(PAST, (whole: string, day = "", gap = "", at = "", clock = "") => {
    const date = dateOf(day);
    const moment = momentOf(date, clock);
    const there = dayIn(city, moment);
    const time = clockIn(city, moment);
    if (there === date) return whole.replace(clock, time);
    const word = DAY_WORDS[there] ?? there;
    const small = at || /^[a-z]/.test(day);
    return `${small ? word.replace(/^[TY]/, (letter) => letter.toLowerCase()) : word}${gap || ` ${at}`}${time}`;
  });
}

/** Only the hours and minutes, for a time that is always today. */
export const shownClock = (clock: string, city: string): string => shownTime(clock, city).slice(-5);

/** A line of History in the time of the chosen city. The person's own lines are always today. */
export function shownEntry(entry: HistoryEntry, city: string): HistoryEntry {
  const made = MADE_AT.exec(entry.id)?.[1];
  if (made) return { ...entry, time: clockIn(city, new Date(Number(made))) };
  return {
    ...entry,
    time: shownTime(entry.time, city).replace(/^Today /, ""),
    detail: entry.detail.replace(
      /^(Sent at )(\d\d:\d\d)$/,
      (_, before: string, clock: string) => `${before}${shownClock(clock, city)}`,
    ),
  };
}

/** The moment something was saved. shownTime turns it into "today at 14:05". */
export const momentNow = (): string => new Date().toISOString();
