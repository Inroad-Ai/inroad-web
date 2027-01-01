import { allCountries } from "country-region-data";

import { REGION_OPTIONS, WORK_PREFERENCE_OPTIONS } from "@/lib/onboarding";
import { EXCLUDED_REGION_OPTIONS } from "@/lib/profile";

/** What decides which jobs are picked. */
export interface JobRuleSet {
  targetRoles: string[];
  workPreference: string[];
  regions: string[];
  excludedPlaces: string[];
}

export interface RuleChange {
  id: keyof JobRuleSet;
  label: string;
  added: string[];
  removed: string[];
}

const LABELS: Record<keyof JobRuleSet, string> = {
  targetRoles: "Target roles",
  workPreference: "Work preference",
  regions: "Where you would move",
  excludedPlaces: "Places left out",
};

type Options = readonly { value: string; label: string }[];
const wordsOf = (options: Options) => options.map(({ value, label }) => [value, label] as const);

/** A target role is the person's own words, so it is never looked up. */
const WORDS: Partial<Record<keyof JobRuleSet, Map<string, string>>> = {
  workPreference: new Map(wordsOf(WORK_PREFERENCE_OPTIONS)),
  regions: new Map(wordsOf(REGION_OPTIONS)),
  excludedPlaces: new Map([
    ...allCountries.map(([name, code]) => [code, name] as const),
    ...wordsOf(EXCLUDED_REGION_OPTIONS),
  ]),
};
const without = (id: keyof JobRuleSet, from: string[], others: string[]) =>
  from.filter((value) => !others.includes(value)).map((value) => WORDS[id]?.get(value) ?? value);

/** What the draft adds to and takes away from the saved rules. The order of a list is not a
 * change to show, since matching does not read it. */
export function ruleChanges(saved: JobRuleSet, draft: JobRuleSet): RuleChange[] {
  return (Object.keys(LABELS) as (keyof JobRuleSet)[])
    .map((id) => ({
      id,
      label: LABELS[id],
      added: without(id, draft[id], saved[id]),
      removed: without(id, saved[id], draft[id]),
    }))
    .filter(({ added, removed }) => added.length + removed.length > 0);
}

/** "2 added, 1 taken away." */
export function changesSummary(changes: RuleChange[]): string {
  const count = (side: "added" | "removed") =>
    changes.reduce((sum, change) => sum + change[side].length, 0);
  const said = [
    count("added") ? `${count("added")} added` : null,
    count("removed") ? `${count("removed")} taken away` : null,
  ].filter(Boolean);
  return said.length ? `${said.join(", ")}.` : "Nothing is different yet.";
}
