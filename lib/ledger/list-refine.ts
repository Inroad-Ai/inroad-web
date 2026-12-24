import { filterGroups } from "./list-filter";
import type { FilterGroup } from "./list-filter";
import type { Item, PipelineKey } from "./types";

const ASKED: Record<
  PipelineKey,
  { title: string; groups: string[]; example: string; said: string }
> = {
  find: {
    title: "Change who we look for",
    groups: ["size", "fit"],
    example: "For example: hotels with a chat",
    said: "Hotels where customers complain",
  },
  job: {
    title: "Change which jobs we look for",
    groups: ["place", "pay"],
    example: "For example: small teams that ship apps",
    said: "User research, remote and paid",
  },
  meet: {
    title: "Change who we look for",
    groups: ["place", "reason"],
    example: "For example: people who left banking",
    said: "Data people from the same city",
  },
  map: {
    title: "Change what we compare",
    groups: ["part", "size"],
    example: "For example: companies that sell home tests",
    said: "Home tests that started last year",
  },
};

export const refineCopy = (pipeline: PipelineKey) => ASKED[pipeline];

export const refineGroups = (pipeline: PipelineKey): FilterGroup[] =>
  ASKED[pipeline].groups.flatMap(
    (id) => filterGroups(pipeline).find((group) => group.id === id) ?? [],
  );

/** One choice for each group, by group id. No entry means anything goes. */
export type RefineChoice = Record<string, string>;

/** The items that do not match the choice, so they would leave the list. */
export const leavers = (pipeline: PipelineKey, items: Item[], choice: RefineChoice): Item[] =>
  items.filter((item) =>
    refineGroups(pipeline).some((group) => {
      const asked = choice[group.id];
      return Boolean(asked) && group.valueOf(item) !== asked;
    }),
  );
