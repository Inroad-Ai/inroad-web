/** The History page: which events show, under which day, and the copy to download. */

import { matchesWords } from "@/lib/data/list-search";

import type { HistoryEvent } from "./reports-api";

export type HistoryFilter = "all" | "you" | "inroad";

export const FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: "all", label: "Done by anyone" },
  { id: "you", label: "Done by you" },
  { id: "inroad", label: "Done by Introlee" },
];

export interface HistoryGroup {
  title: "Today" | "Yesterday" | "Before";
  events: HistoryEvent[];
}

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export function findEvents(
  events: HistoryEvent[],
  filter: HistoryFilter,
  query: string,
): HistoryEvent[] {
  return events.filter(
    (event) =>
      (filter === "all" || event.actor === filter) &&
      matchesWords(query, [
        event.title,
        event.detail,
        event.by,
        ...(event.steps ?? []).flatMap((step) => [step.label, step.detail]),
      ]),
  );
}

/** How much happened, for the row of numbers. */
export function historyNumbers(
  events: HistoryEvent[],
  now: Date,
): { value: number; label: string }[] {
  const week = dayStart(now);
  week.setDate(week.getDate() - 6);
  const count = (test: (event: HistoryEvent) => boolean) => events.filter(test).length;
  return [
    { value: count((event) => new Date(event.at) >= week), label: "In the last 7 days" },
    { value: count((event) => event.actor === "you"), label: "Done by you" },
    { value: count((event) => event.actor === "inroad"), label: "Done by Introlee" },
  ];
}

/** Days are the reader's own; events keep the order they came in (newest first). */
export function groupByDay(events: HistoryEvent[], now: Date): HistoryGroup[] {
  const today = dayStart(now);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const groups: HistoryGroup[] = [
    { title: "Today", events: [] },
    { title: "Yesterday", events: [] },
    { title: "Before", events: [] },
  ];
  for (const event of events) {
    const at = new Date(event.at);
    groups[at >= today ? 0 : at >= yesterday ? 1 : 2]!.events.push(event);
  }
  return groups.filter((group) => group.events.length);
}

export function timeOf(at: string): string {
  return new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function dateOf(at: string): string {
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// A cell starting with one of these would run as a formula in a spreadsheet.
const FORMULA = /^[=+\-@\t\r]/;

const cell = (value: string) =>
  `"${(FORMULA.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export function historyCsv(events: HistoryEvent[]): string {
  const rows = events.map((event) =>
    [event.at, event.by, event.title, event.detail].map(cell).join(","),
  );
  return ["When,Who,What,Detail", ...rows].join("\r\n");
}
