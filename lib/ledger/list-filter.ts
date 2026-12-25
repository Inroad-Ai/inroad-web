import { isNewAccount } from "./account";
import { industryOf, jobPlace, payOf, placeOf, teamSize } from "./list-facts";
import type { Item, PipelineKey } from "./types";
import { workStore } from "./work";

export interface FilterGroup {
  id: string;
  name: string;
  /** Shown on the button when nothing is left out. */
  any: string;
  options: string[];
  valueOf: (item: Item) => string;
}

const sizeGroup = (small: number, large: number): FilterGroup => {
  const names = [
    `Up to ${small} people`,
    `${small} to ${large.toLocaleString("en")}`,
    `More than ${large.toLocaleString("en")}`,
  ];
  return {
    id: "size",
    name: "Team size",
    any: "Any size",
    options: names,
    valueOf: (item) => {
      const size = teamSize(item);
      return names[size <= small ? 0 : size <= large ? 1 : 2] ?? "";
    },
  };
};

/** The first two of `quick` also have their own button above the table. */
const GROUPS: Record<PipelineKey, { quick: [string, string]; groups: FilterGroup[] }> = {
  find: {
    quick: ["industry", "size"],
    groups: [
      {
        id: "fit",
        name: "Fit",
        any: "Any fit",
        options: ["Strong", "Good", "Partial"],
        valueOf: (item) => item.fit,
      },
      {
        id: "email",
        name: "Email",
        any: "Any email",
        options: ["Verified", "Published", "Not public"],
        valueOf: (item) =>
          !item.emailState || item.emailState === "None" ? "Nobody found yet" : item.emailState,
      },
      { id: "industry", name: "Industry", any: "Any industry", options: [], valueOf: industryOf },
      sizeGroup(500, 2000),
    ],
  },
  job: {
    quick: ["place", "pay"],
    groups: [
      {
        id: "fit",
        name: "Fit",
        any: "Any fit",
        options: ["Fits all", "Fits most", "Fits some"],
        valueOf: (item) => item.fit,
      },
      {
        id: "place",
        name: "Where",
        any: "Remote or Lahore",
        options: ["Remote", "In Lahore"],
        valueOf: jobPlace,
      },
      { id: "pay", name: "Pay", any: "Any pay", options: ["Paid", "Not said"], valueOf: payOf },
    ],
  },
  meet: {
    quick: ["place", "reason"],
    groups: [
      {
        id: "reason",
        name: "Reason",
        any: "Any reason",
        options: ["Same problem", "You can help", "Same topic"],
        valueOf: (item) => item.fit,
      },
      {
        id: "way",
        name: "Best way",
        any: "Any way",
        options: ["Email", "LinkedIn", "Contact form"],
        valueOf: (item) => item.way ?? "",
      },
      {
        id: "place",
        name: "Where",
        any: "Anywhere",
        options: ["Pakistan", "Europe"],
        valueOf: placeOf,
      },
    ],
  },
  map: {
    quick: ["part", "size"],
    groups: [
      {
        id: "part",
        name: "Part",
        any: "All five parts",
        options: ["Remote monitoring", "Clinic software", "Mental health"],
        valueOf: (item) => item.sub,
      },
      {
        id: "money",
        name: "Money",
        any: "Any money",
        options: ["Raised lately", "Raised before", "Not public"],
        valueOf: (item) => {
          const change = item.change ?? "Not public";
          if (change === "Not public") return change;
          return change.includes("in 20") ? "Raised before" : "Raised lately";
        },
      },
      sizeGroup(50, 200),
    ],
  },
};

/** What is left out, by group. An empty record shows everything. */
export type Off = Record<string, string[]>;

export interface FilterOption {
  name: string;
  count: number;
}

/** A new account has its own place, so the place of our example is not on the button. */
export const filterGroups = (pipeline: PipelineKey): FilterGroup[] =>
  pipeline === "job" && isNewAccount(workStore(pipeline).get())
    ? GROUPS.job.groups.map((group) =>
        group.id === "place" ? { ...group, any: "Any place" } : group,
      )
    : GROUPS[pipeline].groups;

/** Every value in the list, the usual ones first, so nothing can be hidden without a tick for it. */
export function optionsOf(group: FilterGroup, items: Item[]): FilterOption[] {
  const count = (name: string) => items.filter((item) => group.valueOf(item) === name).length;
  const extra = [...new Set(items.map(group.valueOf))]
    .filter((name) => !group.options.includes(name))
    .sort();
  return [...group.options, ...extra]
    .map((name) => ({ name, count: count(name) }))
    .filter((option) => option.count > 0);
}

export const passesFilters = (pipeline: PipelineKey, item: Item, off: Off): boolean =>
  filterGroups(pipeline).every((group) => !off[group.id]?.includes(group.valueOf(item)));

export function toggleOff(off: Off, group: string, value: string): Off {
  const now = off[group] ?? [];
  const next = now.includes(value) ? now.filter((entry) => entry !== value) : [...now, value];
  const { [group]: _, ...rest } = off;
  return next.length ? { ...rest, [group]: next } : rest;
}

/** The two buttons above the table, with what they let through. */
export function quickFilters(
  pipeline: PipelineKey,
  items: Item[],
  off: Off,
): { id: string; label: string; on: boolean }[] {
  return GROUPS[pipeline].quick.flatMap((id) => {
    const group = filterGroups(pipeline).find((entry) => entry.id === id);
    if (!group) return [];
    const options = optionsOf(group, items);
    const left = options.filter((option) => !off[id]?.includes(option.name));
    const on = left.length < options.length;
    const label = !on
      ? group.any
      : left.length === 1
        ? (left[0]?.name ?? group.any)
        : `${group.name}: ${left.length} of ${options.length}`;
    return [{ id, label, on }];
  });
}

/** One line for each group that hides something, with what comes back without it. */
export function takeAway(
  pipeline: PipelineKey,
  items: Item[],
  off: Off,
): { id: string; label: string; back: number }[] {
  return filterGroups(pipeline)
    .filter((group) => off[group.id]?.length)
    .map((group) => {
      const { [group.id]: hidden = [], ...rest } = off;
      const left = optionsOf(group, items).filter((option) => !hidden.includes(option.name));
      return {
        id: group.id,
        label: left.length
          ? `Only ${left.map((option) => option.name.toLowerCase()).join(" or ")}`
          : `No ${group.name.toLowerCase()} at all`,
        back: items.filter((item) => passesFilters(pipeline, item, rest)).length,
      };
    });
}
