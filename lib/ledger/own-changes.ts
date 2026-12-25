import { z } from "zod";

import { createStore } from "./create-store";
import { changeWork, log } from "./work";
import { TWO_SOURCES } from "./work-settled";

export interface MarketChange {
  id: string;
  when: string;
  company: string;
  what: string;
  before: string;
  now: string;
  where: string;
  older?: boolean;
}

const row = (
  when: string,
  company: string,
  what: string,
  before: string,
  now: string,
  where: string,
): MarketChange => ({
  id: `${company}-${what}`.toLowerCase().replace(/\s+/g, "-"),
  when,
  company,
  what,
  before,
  now,
  where,
});

const SHIPPED: MarketChange[] = [
  row("Today", "Lumen Sleep", "Price", "$40 a month", "For each patient", "Their price page"),
  row("Today", "Beacon Heart", "Price", "Not public", "When a nurse steps in", "Their price page"),
  row("Today", "Quill Notes", "Price", "$99 a month", "For each visit", "Their price page"),
  row(
    "2 Jan",
    "Clearwell Clinics",
    "New plan",
    "Large clinics only",
    "Small clinics too",
    "Their price page",
  ),
  row("1 Jan", "Stillwater Mind", "Who pays", "Patients", "Employers", "Press release"),
  row("30 Dec", "Pulsebridge", "Money", "Nothing listed", "Raised in October", "Company register"),
  {
    ...row("28 Dec", "Saffron Health", "Where", "One country", "Three countries", "Press release"),
    older: true,
  },
  {
    ...row("22 Dec", "Kindred Line", "Team", "28 people", "35 people", "Their team page"),
    older: true,
  },
  {
    ...row("21 Dec", "Copper Pharmacy", "Where", "Two cities", "Six cities", "Their home page"),
    older: true,
  },
];

const FOUND: MarketChange = row(
  "Just now",
  "Hearth Care",
  "Price",
  "$30 a month",
  "$25 a month",
  "Their price page",
);

const changesSchema = z.object({
  read: z.array(z.string()),
  checked: z.boolean(),
  /** Which number for the people at Stillwater Mind, or an empty string. */
  people: z.string(),
});
export type Changes = z.infer<typeof changesSchema>;
export const changesStore = createStore<Changes>(
  { read: [], checked: false, people: "" },
  { key: "own-changes", schema: changesSchema },
);

export const allChanges = (state: Changes): MarketChange[] =>
  state.checked ? [FOUND, ...SHIPPED] : SHIPPED;
export const unreadChanges = (state: Changes): number =>
  allChanges(state).filter((change) => !state.read.includes(change.id)).length;

const SINCE_FRIDAY = ["Just now", "Today", "2 Jan", "1 Jan"];
/** Changes from Friday 1 January until now. */
export const sinceFriday = (changes: MarketChange[]): MarketChange[] =>
  changes.filter((change) => SINCE_FRIDAY.includes(change.when));

export function markRead(ids: string[]): () => void {
  const before = changesStore.get();
  changesStore.set({ ...before, read: [...new Set([...before.read, ...ids])] });
  return () => changesStore.set(before);
}

export const CHANGE_GROUPS = ["All", "Price", "Who pays", "Money", "Other"];
export function inGroup(change: MarketChange, group: string): boolean {
  if (group === "All") return true;
  const kind = change.what === "New plan" ? "Price" : change.what;
  return CHANGE_GROUPS.includes(kind) ? kind === group : group === "Other";
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
export function changesHeadline(changes: MarketChange[]): string {
  const fresh = changes.filter(
    (change) => change.what === "Price" && (change.when === "Today" || change.when === "Just now"),
  ).length;
  if (!fresh) return "No price changed today";
  return `${WORDS[fresh] ?? fresh} ${fresh === 1 ? "company" : "companies"} changed their price today`;
}

export const PEOPLE_SOURCES = [
  { value: "210", source: "Their team page, 1 January" },
  { value: "260", source: "Company register, June" },
];

/** Settles the two numbers for Stillwater Mind everywhere they are used. */
export function pickPeople(value: string): () => void {
  const before = changesStore.get();
  changesStore.set({ ...before, people: value });
  const undoItem = changeWork("map", (work) =>
    log(
      {
        ...work,
        approved: [...work.approved, TWO_SOURCES],
        items: work.items.map((item) =>
          item.name === "Stillwater Mind" ? { ...item, people: value } : item,
        ),
      },
      `You picked ${value} people for Stillwater Mind`,
      PEOPLE_SOURCES.find((entry) => entry.value === value)?.source ?? "",
    ),
  );
  return () => {
    undoItem();
    changesStore.set(before);
  };
}

/** Asks the question again, here, on Home and on the task list. */
export function askPeopleAgain(): void {
  changesStore.set((current) => ({ ...current, people: "" }));
  changeWork("map", (work) => ({
    ...work,
    approved: work.approved.filter((id) => id !== TWO_SOURCES),
  }));
}

export const changeAsFact = (change: MarketChange) =>
  `${change.company}: ${change.what.toLowerCase()} went from “${change.before}” to “${change.now}”.`;
