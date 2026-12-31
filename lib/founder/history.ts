/** The History page: which events show, under which day, and the copy to download. */

import type { HistoryEvent } from "./reports-api";

export type HistoryFilter = "all" | "you" | "inroad";

export const FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "you", label: "You" },
  { id: "inroad", label: "IntroLee" },
];

export interface HistoryGroup {
  title: "Today" | "Yesterday" | "Before";
  events: HistoryEvent[];
}

const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Days are the reader's own; events keep the order they came in (newest first). */
export function groupByDay(
  events: HistoryEvent[],
  filter: HistoryFilter,
  now: Date,
): HistoryGroup[] {
  const today = dayStart(now);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const groups: HistoryGroup[] = [
    { title: "Today", events: [] },
    { title: "Yesterday", events: [] },
    { title: "Before", events: [] },
  ];
  for (const event of events) {
    if (filter !== "all" && event.actor !== filter) continue;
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
