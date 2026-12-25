import { checkAnswers } from "./list-facts";
import type { Item, PipelineKey } from "./types";

export interface ListColumn {
  id: string;
  name: string;
  width: number;
  tip?: string;
  /** Plain text of the cell, for the download. */
  text: (item: Item) => string;
  /** Can be added, but is not shown at first. */
  extra?: boolean;
}

const stage: ListColumn = {
  id: "stage",
  name: "Where it is",
  width: 11,
  text: (item) => item.stage ?? "",
};
const checks = (item: Item) =>
  checkAnswers(item)
    .filter((check) => check.answer === "yes")
    .map((check) => check.name)
    .join("; ");

const COLUMNS: Record<PipelineKey, ListColumn[]> = {
  find: [
    { id: "name", name: "Company", width: 19, text: (item) => item.name },
    {
      id: "why",
      name: "Why now",
      width: 27,
      tip: "What happened, and when",
      text: (item) => item.why,
    },
    {
      id: "fit",
      name: "Fit",
      width: 8,
      tip: "How well they match your rules in How we choose",
      text: (item) => item.fit,
    },
    { id: "checks", name: "Your checks", width: 13, tip: "Hover one to read it", text: checks },
    { id: "person", name: "Write to", width: 14, text: (item) => item.person ?? "" },
    { ...stage, width: 10 },
    { id: "newest", name: "Newest", width: 9, text: (item) => item.newest ?? "" },
  ],
  job: [
    {
      id: "name",
      name: "Job",
      width: 23,
      text: (item) => `${item.role ?? item.sub}, ${item.name}`,
    },
    { id: "why", name: "Why it fits", width: 23, text: (item) => item.why },
    {
      id: "skills",
      name: "You show",
      width: 13,
      tip: "Needs in the post that your resume proves",
      text: (item) => (item.skills ?? "").replace("/", " of "),
    },
    { id: "missing", name: "Still missing", width: 16, text: (item) => item.missing ?? "" },
    { id: "person", name: "Hiring", width: 13, text: (item) => item.person ?? "" },
    { id: "closes", name: "Closes in", width: 12, text: (item) => `${item.daysLeft ?? ""} days` },
    { ...stage, extra: true },
  ],
  meet: [
    { id: "name", name: "Person", width: 24, text: (item) => `${item.name}, ${item.sub}` },
    { id: "why", name: "What you share", width: 28, text: (item) => item.why },
    {
      id: "fit",
      name: "Reason",
      width: 14,
      tip: "Why you two should talk",
      text: (item) => item.fit,
    },
    {
      id: "sure",
      name: "Open to talk",
      width: 11,
      tip: "Yes only if they say so in public",
      text: (item) => item.sure ?? "",
    },
    { id: "way", name: "Best way", width: 12, text: (item) => item.way ?? "" },
    stage,
  ],
  map: [
    { id: "name", name: "Company", width: 19, text: (item) => item.name },
    { id: "part", name: "Part", width: 16, text: (item) => item.sub },
    { id: "why", name: "What it shows", width: 25, text: (item) => item.why },
    { id: "started", name: "Since", width: 7, text: (item) => item.started ?? "" },
    { id: "people", name: "Team", width: 8, text: (item) => item.people ?? "" },
    { id: "change", name: "Money", width: 16, text: (item) => item.change ?? "" },
    {
      id: "watch",
      name: "Watch",
      width: 9,
      tip: "We tell you when it changes",
      text: (item) => (item.watching ? "Yes" : "No"),
    },
  ],
};

export const allColumns = (pipeline: PipelineKey) => COLUMNS[pipeline];

/** The widths together, so the narrow first column keeps its size. */
const TOTAL = 100;

/** `changed` holds the columns whose first setting was turned around. The name always shows. */
export function shownColumns(pipeline: PipelineKey, changed: string[]): ListColumn[] {
  const shown = COLUMNS[pipeline].filter(
    (column) => changed.includes(column.id) === Boolean(column.extra),
  );
  const sum = shown.reduce((total, column) => total + column.width, 0);
  return shown.map((column) => ({
    ...column,
    width: Math.round((column.width / sum) * TOTAL * 10) / 10,
  }));
}

const quote = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);
/** A sheet program must not run a cell as a formula. */
const safe = (value: string) => (/^[=+\-@]/.test(value) ? `'${value}` : value);

export function toCsv(columns: ListColumn[], items: Item[]): string {
  const lines = [
    columns.map((column) => column.name),
    ...items.map((item) => columns.map((column) => column.text(item))),
  ];
  return lines.map((line) => line.map((value) => quote(safe(value))).join(",")).join("\r\n");
}
