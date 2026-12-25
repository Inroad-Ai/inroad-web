import { fitWord, inOrder, lastName } from "./rules-preview";
import type { Rules } from "./rules-preview";
import { candidatesFor, rulesStores } from "./rules-store";
import type { Item, PipelineKey } from "./types";
import { workStore } from "./work";
import type { Work } from "./work";
import { followWords } from "./words-apply";
import { wordsStores } from "./words-store";

const ranked = (pipeline: PipelineKey, items: Item[], rules: Rules) =>
  inOrder(candidatesFor(pipeline, items), rules).map(({ candidate, score }) => ({
    name: lastName(candidate.name),
    score,
  }));

/** In the market the rules put the parts in order, so a company stands where its part stands. */
const nameIn = (pipeline: PipelineKey, item: Item) => (pipeline === "map" ? item.sub : item.name);

/** Sorts the list the way How we choose shows it. */
export function byRules(
  pipeline: PipelineKey,
  items: Item[],
  rules: Rules,
): (a: Item, b: Item) => number {
  const places = new Map(
    ranked(pipeline, items, rules).map((entry, place) => [entry.name, place] as const),
  );
  const placeOf = (item: Item) => places.get(nameIn(pipeline, item)) ?? places.size;
  return (a, b) => placeOf(a) - placeOf(b);
}

const done = new WeakMap<Item[], { rules: Rules; items: Item[] }>();

/**
 * The list with the fit words that these rules give. Only companies have such a word: for a job it
 * says how much of the post the resume covers, and for a person why you two should talk.
 */
export function followRules(pipeline: PipelineKey, items: Item[], rules: Rules): Item[] {
  if (pipeline !== "find" || rules.values.every((value) => value <= 1)) return items;
  const before = done.get(items);
  if (before?.rules === rules) return before.items;
  const scores = new Map(
    ranked(pipeline, items, rules).map((entry) => [entry.name, entry.score] as const),
  );
  const next = items.map((item) => {
    const score = scores.get(item.name);
    const fit = score === undefined ? undefined : fitWord(pipeline, score);
    return !fit || fit === item.fit ? item : { ...item, fit, firstFit: item.firstFit ?? item.fit };
  });
  done.set(items, { rules, items: next });
  return next;
}

/** The work as every page shows it, for answers that are written outside a page. */
export function workNow(pipeline: PipelineKey): Work {
  const work = workStore(pipeline).get();
  return {
    ...work,
    items: followRules(pipeline, work.items, rulesStores.of(pipeline).get().saved),
    messages: followWords(pipeline, work, wordsStores.of(pipeline).get()),
  };
}
