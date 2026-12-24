import { DATA } from "./data";
import { passesFilters } from "./list-filter";
import type { Off } from "./list-filter";
import { teamSize } from "./list-facts";
import type { Item, PipelineKey } from "./types";

const YEAR_END = 12;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Bigger is newer. The mock day is 4 January, so autumn and winter dates belong to last year. */
export function newness(date = ""): number {
  if (date === "Today") return 1000;
  const [day, name = ""] = date.split(" ");
  const month = MONTHS.indexOf(name.slice(0, 3));
  if (month < 0) return -1000;
  return (month > 5 ? month - YEAR_END : month) * 31 + Number(day);
}

const rank = (order: string[], value = "") => {
  const at = order.indexOf(value);
  return at < 0 ? order.length : at;
};
const FITS = ["Strong", "Good", "Partial", "Fits all", "Fits most", "Fits some"];
const REASONS = [
  "Same problem",
  "You can help",
  "Same school",
  "Same city",
  "Same job",
  "Same event",
  "Same topic",
];

type Compare = (a: Item, b: Item) => number;
const byNew: Compare = (a, b) =>
  newness(b.newest ?? b.changedOn) - newness(a.newest ?? a.changedOn);
const byFit: Compare = (a, b) => rank(FITS, a.fit) - rank(FITS, b.fit);
const byTeam: Compare = (a, b) => teamSize(b) - teamSize(a);

const SORTS: Record<PipelineKey, { name: string; compare: Compare }[]> = {
  find: [
    { name: "Newest first", compare: byNew },
    { name: "Best fit first", compare: byFit },
    { name: "Biggest team first", compare: byTeam },
  ],
  job: [
    { name: "Closing first", compare: (a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0) },
    { name: "Best fit first", compare: byFit },
    { name: "Newest first", compare: (a, b) => b.index - a.index },
  ],
  meet: [
    { name: "Best reason first", compare: (a, b) => rank(REASONS, a.fit) - rank(REASONS, b.fit) },
    {
      name: "Open to talk first",
      compare: (a, b) => rank(["Says so"], a.sure) - rank(["Says so"], b.sure),
    },
    { name: "Newest first", compare: byNew },
  ],
  map: [
    { name: "Newest first", compare: byNew },
    { name: "Biggest team first", compare: byTeam },
    { name: "By part", compare: (a, b) => a.sub.localeCompare(b.sub) },
  ],
};
export const sortNames = (pipeline: PipelineKey) => SORTS[pipeline].map((sort) => sort.name);

export const ALL = "All";
const inStage =
  (...stages: string[]) =>
  (item: Item) =>
    stages.includes(item.stage ?? "");
/** In the order of the tabs. The last tab always shows everything. */
const VIEWS: Record<PipelineKey, ((item: Item) => boolean)[]> = {
  find: [inStage("Written"), inStage("Sent"), inStage("Replied", "Call booked")],
  job: [inStage("Ready"), inStage("Sent"), inStage("Answered", "Interview", "Offer")],
  meet: [inStage("Written"), inStage("Sent"), inStage("Answered", "Call booked")],
  map: [
    (item) => Boolean(item.watching),
    (item) => item.started === "2025",
    (item) => item.change !== "Not public" && !item.change?.includes("in 20"),
  ],
};

export function viewTabs(pipeline: PipelineKey, items: Item[]): { name: string; count: number }[] {
  return DATA[pipeline].views.map(({ name }, index) => {
    const inView = VIEWS[pipeline][index];
    return { name, count: inView ? items.filter(inView).length : items.length };
  });
}

export interface ListQuery {
  view: string;
  sort: string;
  off: Off;
  word: string;
}

const text = (item: Item) =>
  [
    item.name,
    item.sub,
    item.why,
    item.person,
    item.stage,
    item.fit,
    item.missing,
    item.way,
    item.change,
  ]
    .join(" ")
    .toLowerCase();

export const matchesWord = (item: Item, word: string) => {
  const all = text(item);
  return word
    .toLowerCase()
    .split(/\s+/)
    .every((part) => all.includes(part));
};

/** The rows to show. Equal rows keep the order of the list. */
export function listRows(
  pipeline: PipelineKey,
  items: Item[],
  { view, sort, off, word }: ListQuery,
): Item[] {
  const tab = DATA[pipeline].views.findIndex((entry) => entry.name === view);
  const inView = VIEWS[pipeline][tab];
  const compare = (SORTS[pipeline].find((entry) => entry.name === sort) ?? SORTS[pipeline][0])
    ?.compare;
  const rows = items.filter(
    (item) =>
      (!inView || inView(item)) &&
      passesFilters(pipeline, item, off) &&
      matchesWord(item, word.trim()),
  );
  return compare ? [...rows].sort(compare) : rows;
}
