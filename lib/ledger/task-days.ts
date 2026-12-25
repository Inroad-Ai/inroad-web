import type { Task } from "./types";

/** The day the mock data is set on: Monday 4 January 2027. Every date in the app counts from here. */
export const TODAY = new Date(2027, 0, 4);

const DAY = 86_400_000;
export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const NO_DAY = 1000;
/** "4 January 2027", for files the person keeps. */
export const TODAY_TEXT = `${TODAY.getDate()} ${MONTHS[TODAY.getMonth()] ?? ""} ${TODAY.getFullYear()}`;

export const addDays = (days: number) =>
  new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + days);
const daysUntil = (date: Date) => Math.round((date.getTime() - TODAY.getTime()) / DAY);

/** "Today", "Tomorrow", a weekday this week, or a date such as "9 March". */
export function dayLabel(date: Date): string {
  const days = daysUntil(date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1 && days < 7) return WEEKDAYS[date.getDay()] ?? "";
  return `${date.getDate()} ${MONTHS[date.getMonth()] ?? ""}`;
}

/** Days from today for a label such as "Friday", "Next week" or "1 March". */
export function daysAway(label: string): number {
  const text = label.trim().toLowerCase();
  if (text === "today") return 0;
  if (text === "tomorrow") return 1;
  if (text === "this week") return 4;
  if (text === "next week") return 7;
  const weekday = WEEKDAYS.findIndex((name) => name.toLowerCase() === text);
  if (weekday >= 0) return (weekday - TODAY.getDay() + 7) % 7 || 7;
  const [day, name] = text.split(" ");
  const month = MONTHS.findIndex((entry) => entry.toLowerCase() === name);
  if (month < 0 || !Number(day)) return NO_DAY;
  const thisYear = daysUntil(new Date(TODAY.getFullYear(), month, Number(day)));
  return thisYear >= 0
    ? thisYear
    : daysUntil(new Date(TODAY.getFullYear() + 1, month, Number(day)));
}

/** The value a date input needs. */
export function dateValue(label: string): string {
  const date = addDays(Math.min(daysAway(label), 365));
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function labelFromValue(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return "";
  const date = new Date(year, month - 1, day);
  return daysUntil(date) < 0 ? "" : dayLabel(date);
}

const GROUPS = [
  { name: "Today", until: 0 },
  { name: "Tomorrow", until: 1 },
  { name: "This week", until: 6 },
  { name: "Next week", until: 13 },
  { name: "After next week", until: Infinity },
];

export function groupTasks<T extends Pick<Task, "due">>(
  tasks: T[],
): { name: string; tasks: T[] }[] {
  const sorted = [...tasks].sort((a, b) => daysAway(a.due) - daysAway(b.due));
  return GROUPS.map((group, index) => ({
    name: group.name,
    tasks: sorted.filter((task) => {
      const days = daysAway(task.due);
      return days <= group.until && days > (GROUPS[index - 1]?.until ?? -Infinity);
    }),
  })).filter((group) => group.tasks.length > 0);
}

/** Open tasks for each working day of this week. */
export function weekLoad(tasks: Pick<Task, "due">[]): { day: string; count: number }[] {
  return ["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => ({
    day,
    count: tasks.filter((task) => daysAway(task.due) === index).length,
  }));
}

const WHEN =
  /[\s,]*\b(?:(?:on|by|before|for)\s+)?(today|tonight|tomorrow|this week|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2} (?:january|february|march|april|may|june|july|august|september|october|november|december))\b/i;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Splits a sentence such as "call Nora back on Friday" into the task and its day. */
export function readTask(sentence: string): { title: string; due: string | null } {
  const text = sentence.trim().replace(/[.\s]+$/, "");
  const found = WHEN.exec(text);
  const without = found ? text.replace(found[0], "").trim() : text;
  const kept = without || text;
  const title = capital(kept);
  const word = found?.[1]?.toLowerCase();
  if (!word || !without) return { title, due: null };
  if (word === "tonight") return { title, due: "Today" };
  const [first = "", ...rest] = word.split(" ");
  const due = /\d/.test(first) ? [first, ...rest.map(capital)].join(" ") : capital(word);
  return { title, due };
}
