/** Why a person stands where they do in the How we choose preview, in words. */

import type { PreviewPerson, PreviewSignal, Weights } from "@/lib/api-client/meet-people";

import { WEIGHT_FIELDS, moveWords, weightWords } from "./choosing";

type Facts = { match: string; unknown: string; partial?: string; no?: string };

const FACTS: Record<PreviewSignal["key"], Facts> = {
  role: {
    match: "Their role fits",
    partial: "Their role partly fits",
    unknown: "We do not know their role",
    no: "Their role does not fit",
  },
  field: {
    match: "Their field fits",
    partial: "Their field partly fits",
    unknown: "We do not know their field",
    no: "Their field does not fit",
  },
  place: {
    match: "They are where you asked",
    partial: "They are close to where you asked",
    unknown: "We do not know where they are",
    no: "They are somewhere else",
  },
  subject: {
    match: "They talk about why you want to meet",
    partial: "They touch on why you want to meet",
    unknown: "We found nothing from them on why you want to meet",
    no: "They talk about something else",
  },
  open_to_talk: {
    match: "They say they are open to talk",
    unknown: "They do not say if they are open to talk",
  },
  can_help: {
    match: "You can help them",
    unknown: "We do not know if you can help them",
  },
};

const factWords = ({ key, result }: PreviewSignal): string =>
  FACTS[key][result] ?? FACTS[key].unknown;

const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

function namesOf(people: PreviewPerson[]): string {
  const [first, second] = people;
  if (!first) return "";
  if (!second) return first.name;
  return people.length === 2
    ? `${first.name} and ${second.name}`
    : `${first.name} and ${people.length - 1} others`;
}

/** What a changed rule did, from what we found and whether it counts more or less now. */
function changeWords(signal: PreviewSignal, saved: Weights, tried: Weights): string {
  const fact = factWords(signal);
  const more = tried[signal.key] > saved[signal.key];
  // Not knowing costs only part of the points, so it can still help someone with a low score.
  if (signal.result === "unknown" && more === signal.effect > 0) {
    return more
      ? `${fact}. That counts more now, but costs them little.`
      : `${fact}. That counts less now, so the other rules decide more.`;
  }
  return `${fact}, and that counts ${more ? "more" : "less"} now.`;
}

/** The strongest things in someone's favour, for a place that did not change. */
export function whyHere(person: PreviewPerson, weights: Weights): string {
  const signals = (person.signals ?? []).filter((signal) => weights[signal.key] > 0);
  if (!signals.length) return person.rank == null ? "Not checked yet, so they come last." : "";
  const heaviest = (result: PreviewSignal["result"]) =>
    signals
      .filter((signal) => signal.result === result)
      .sort((a, b) => weights[b.key] - weights[a.key]);
  const [first, second] = [...heaviest("match"), ...heaviest("partial")];
  if (!first) return "Nothing we found matches what you asked for yet.";
  return second
    ? `${factWords(first)}, and ${lowerFirst(factWords(second))}.`
    : `${factWords(first)}.`;
}

/** Why someone moved: the rule that moved them most, or who went past them. */
export function whyMoved(
  person: PreviewPerson,
  people: PreviewPerson[],
  saved: Weights,
  tried: Weights,
): string {
  if (person.new_here) return "You no longer leave out their job title.";
  const up = person.before - person.after;
  if (!up) return whyHere(person, tried);

  const score = (person.rank ?? 0) - (person.rank_before ?? person.rank ?? 0);
  if (Math.sign(score) === Math.sign(up)) {
    const [top] = (person.signals ?? [])
      .filter((signal) => Math.sign(signal.effect) === Math.sign(up))
      .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));
    if (top) return changeWords(top, saved, tried);
  }
  const passed = people.filter((other) =>
    up > 0
      ? other.before < person.before && other.after > person.after
      : other.before > person.before && other.after < person.after,
  );
  if (!passed.length) return up > 0 ? "Somebody above them is now left out." : "";
  return up > 0 ? `${namesOf(passed)} went below them.` : `${namesOf(passed)} went ahead of them.`;
}

export type Move = { text: string; way: "up" | "down" | "same" };

export function moveOf(person: PreviewPerson): Move {
  if (person.new_here) return { text: "Back", way: "up" };
  const way = person.after < person.before ? "up" : person.after > person.before ? "down" : "same";
  return { text: moveWords(person.before, person.after), way };
}

const count = (n: number): string => (n === 1 ? "1 person goes" : `${n} people go`);

/** The whole change in a sentence or two. */
export function movesSummary(people: PreviewPerson[]): string {
  const ways = people.map((person) => moveOf(person).way);
  const up = ways.filter((way) => way === "up").length;
  const down = ways.filter((way) => way === "down").length;
  if (!up && !down) return "Nobody changes place.";
  const moves =
    up && down
      ? `${count(up)} up and ${down} down.`
      : up
        ? `${count(up)} up.`
        : `${count(down)} down.`;
  const first = people.find((person) => person.after === 1);
  return first && moveOf(first).way === "up" ? `${moves} ${first.name} is now first.` : moves;
}

export interface RuleRow {
  key: PreviewSignal["key"];
  fact: string;
  counts: string;
  /** What changing this rule did to their score, when it did anything. */
  effect: "up" | "down" | null;
}

/** Every rule for one person: what we found and how much it counts. */
export const ruleRows = (person: PreviewPerson, weights: Weights): RuleRow[] =>
  WEIGHT_FIELDS.flatMap(({ key }) => {
    const signal = (person.signals ?? []).find((s) => s.key === key);
    if (!signal) return [];
    return {
      key,
      fact: factWords(signal),
      counts: weights[key] ? `Counts: ${weightWords(weights[key])}` : "Does not count",
      effect: signal.effect > 0 ? "up" : signal.effect < 0 ? "down" : null,
    };
  });

export function scoreWords(person: PreviewPerson): string | null {
  if (person.rank == null) return null;
  const was = person.rank_before;
  return was == null || was === person.rank
    ? `Score ${person.rank} out of 100`
    : `Score ${person.rank} out of 100, was ${was}`;
}
