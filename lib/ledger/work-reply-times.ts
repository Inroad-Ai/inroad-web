import type { DraftLine, PipelineKey } from "./types";

export interface Slot {
  id: string;
  day: string;
  time: string;
  busy?: boolean;
}

const slot = (day: string, time: string, busy?: boolean): Slot => ({
  id: `${day} ${time}`,
  day,
  time,
  busy,
});

const SLOTS: Record<PipelineKey, Slot[]> = {
  find: [slot("Thu 7", "11:00"), slot("Thu 7", "15:00"), slot("Fri 8", "10:00")],
  job: [slot("Thu 7", "11:00"), slot("Fri 8", "10:00"), slot("Fri 8", "16:00")],
  meet: [slot("Wed 6", "17:00", true), slot("Fri 8", "10:00")],
  map: [],
};
const FIRST: Record<PipelineKey, string[]> = {
  find: ["Thu 7 11:00", "Thu 7 15:00"],
  job: ["Thu 7 11:00", "Fri 8 10:00"],
  meet: ["Fri 8 10:00"],
  map: [],
};
/** Free, and not promised to anybody in the ready answer. In Meet that answer says yes to Friday at 10:00. */
const OPEN: Record<PipelineKey, Slot[]> = {
  find: SLOTS.find.filter((entry) => FIRST.find.includes(entry.id)),
  job: SLOTS.job.filter((entry) => FIRST.job.includes(entry.id)),
  meet: [slot("Fri 8", "16:00")],
  map: [],
};
const DAYS: Record<string, string> = { Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };
const dayName = (day: string) => DAYS[day.slice(0, 3)] ?? day;

export const slotsFor = (pipeline: PipelineKey) => SLOTS[pipeline];
export const firstPicked = (pipeline: PipelineKey) => FIRST[pipeline];
export const openSlots = (pipeline: PipelineKey) => OPEN[pipeline];

/** The line that stands on the calendar always has this proof. */
export const CALENDAR = "C1";

/** "Thursday at 11:00 or 15:00, or Friday at 10:00" */
export function sayTimes(slots: Slot[]): string {
  const days = [...new Set(slots.map((entry) => entry.day))];
  return days
    .map((day) => {
      const times = slots.filter((entry) => entry.day === day).map((entry) => entry.time);
      return `${dayName(day)} at ${times.join(" or ")}`;
    })
    .join(", or ");
}

/** The times we offer to somebody new, in words. Every text that offers a call uses these. */
export const firstTimes = (pipeline: PipelineKey) => sayTimes(OPEN[pipeline]);

/** The sentence that offers the picked times. */
export function timeLine(pipeline: PipelineKey, picked: string[]): DraftLine {
  const slots = SLOTS[pipeline].filter((entry) => picked.includes(entry.id));
  const [first, ...rest] = [...new Set(slots.map((entry) => entry.day))].map((day) =>
    sayTimes(slots.filter((entry) => entry.day === day)),
  );
  const none = !first;
  const text = {
    find: none
      ? "Shall I show it on ten of your own answers? Tell me which day suits you."
      : `Shall I show it on ten of your own answers? ${sayTimes(slots)} works for me.`,
    job: none
      ? "Thank you, Mara. Tell me which day suits you best."
      : `Thank you, Mara. ${first} works for me${rest.length ? `, or ${rest.join(", or ")}` : ""}.`,
    meet: none
      ? "Thank you, Daniel. Neither time works for me. Could we talk next week?"
      : `${first} is great, thank you Daniel.`,
    map: "",
  }[pipeline];
  return { text, proofId: CALENDAR };
}

/** Puts the new offer where the old one was, or before the last line when it was deleted. */
export function withTimes(lines: DraftLine[], next: DraftLine): DraftLine[] {
  const at = lines.findIndex((line) => line.proofId === CALENDAR);
  return at < 0
    ? [...lines, next]
    : lines
        .map((line, index) => (index === at ? next : line))
        .filter((line, index) => index === at || line.proofId !== CALENDAR);
}

/** Reads "offer Friday only" or "add Friday". Null when no day in it is on offer. */
export function readDays(pipeline: PipelineKey, text: string, picked: string[]): string[] | null {
  const ask = text.toLowerCase();
  const free = SLOTS[pipeline].filter((entry) => !entry.busy);
  const named = free.filter(
    (entry) =>
      ask.includes(dayName(entry.day).toLowerCase()) &&
      (!/\d{1,2}:\d{2}/.test(ask) || ask.includes(entry.time)),
  );
  if (!named.length || !/\b(offer|only|add|also|not|without|drop|remove|no)\b/.test(ask))
    return null;
  const ids = named.map((entry) => entry.id);
  if (/\b(not|without|drop|remove|no)\b/.test(ask)) return picked.filter((id) => !ids.includes(id));
  if (/\b(add|also)\b/.test(ask)) return [...new Set([...picked, ...ids])];
  return ids;
}
