import { DATA, EXTRAS } from "./data";
import type { Item, PipelineKey } from "./types";

export interface Rules {
  /** One number from 1 (ignore) to 5 (very important) for each slider. */
  values: number[];
  never: string[];
  /** Names let in or kept out by hand. They win over the sliders. */
  letIn: string[];
  keptOut: string[];
}

export interface Candidate {
  name: string;
  sub: string;
  text: string;
  /** How much each rule finds here, from 1 to 5. */
  marks: number[];
  /** Already talking to them, so a rule never takes them away. */
  safe: boolean;
  /** Puts the score under the first rules where the first fit word says it is. */
  lift?: number;
}

export interface Ranked extends Candidate {
  score: number;
  inList: boolean;
  /** Places up (above zero) or down since the saved rules. */
  moved: number;
}

export interface Preview {
  rows: Ranked[];
  enters: Ranked[];
  leaves: Ranked[];
  /** Named in what is always left out, but kept because you already write with them. */
  stays: Ranked[];
}

export const LEVELS = ["Ignore", "A little", "Some", "Important", "Very important"];

/** Marks of the five best ones, in the order of the preview in the mock data. */
const BEST = [
  [5, 2, 3, 4, 1],
  [4, 5, 2, 3, 2],
  [3, 3, 5, 2, 4],
  [2, 4, 1, 5, 3],
  [1, 2, 4, 2, 5],
];

/** Words that show a rule is met, one list for each slider. */
export const SIGNS: Record<PipelineKey, string[][]> = {
  find: [
    ["ai ", "assistant", "chat", "agent", "helpdesk", "zendesk", "intercom"],
    ["hiring", "looking for"],
    ["complain", "wrong", "refund", "old "],
    ["doubled", "support team", "team"],
    ["new head", "lead"],
  ],
  job: [
    ["remote", "lahore"],
    ["paid", "pays"],
    ["project", "booking", "app", "user tests", "real"],
    ["small", "team of", "studio"],
    ["closes", "jan"],
  ],
  meet: [
    ["data", "sensor", "pipeline"],
    ["open", "asks", "hiring", "event"],
    ["you can help", "looks for", "asks for", "advice"],
    ["karachi", "city", "school", "university"],
    ["spoke", "talk", "writes", "wrote", "podcast"],
  ],
  map: [["companies"], ["money"], ["jobs"], ["price"], ["news"]],
};

const FOUND = 3.8;
/** A score under this is not enough to be in the list. */
export const LINE = 1.25;

export const lastName = (name: string) => name.split(", ").at(-1) ?? name;

const SMALL = new Set([
  "work",
  "people",
  "who",
  "ask",
  "asks",
  "for",
  "the",
  "all",
  "any",
  "with",
  "and",
  "that",
  "of",
  "in",
]);
const single = (word: string) =>
  word === "news" ? word : word.replace(/ies$/, "y").replace(/([^s])s$/, "$1");
const plain = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(single);

/** True when something the person always leaves out is named in the text. */
export function blockedBy(never: string[], text: string): string {
  const words = ` ${plain(text).join(" ")} `;
  return (
    never.find((entry) => {
      const wanted = plain(entry).filter((word) => !SMALL.has(word));
      return wanted.length > 0 && words.includes(` ${wanted.join(" ")} `);
    }) ?? ""
  );
}

function marksFor(pipeline: PipelineKey, name: string, text: string): number[] {
  const place = DATA[pipeline].rules.preview.findIndex((entry) => lastName(entry) === name);
  const best = BEST[place];
  if (best) return best;
  const small = `${text.toLowerCase()} `;
  const marks = SIGNS[pipeline].map((signs) =>
    signs.some((sign) => small.includes(sign)) ? FOUND : 1,
  );
  let kept = 0;
  const capped = marks.map((mark) => (mark > 1 && ++kept > 2 ? 1 : mark));
  return kept ? capped : capped.map((mark, index) => (index === 0 ? FOUND : mark));
}

/** The fit words from best to weakest, where the word says how well it matches. */
const FIT_WORDS: Partial<Record<PipelineKey, string[]>> = {
  find: ["Strong", "Good", "Partial"],
  job: ["Fits all", "Fits most", "Fits some"],
};
const BANDS = [
  { from: 2.5, to: 5 },
  { from: 1.6, to: 2.45 },
  { from: 0, to: 1.55 },
];
const CLOSE = 1e-6;

/** The word for a score. Undefined when this pipeline has no such words. */
export const fitWord = (pipeline: PipelineKey, score: number): string | undefined =>
  FIT_WORDS[pipeline]?.[BANDS.findIndex((band) => score >= band.from - CLOSE)];

function liftFor(pipeline: PipelineKey, item: Omit<Item, "index">, marks: number[]): number {
  const band = BANDS[FIT_WORDS[pipeline]?.indexOf(item.firstFit ?? item.fit) ?? -1];
  if (!band || BEST.includes(marks)) return 0;
  const score = scoreOf(
    marks,
    DATA[pipeline].rules.sliders.map((slider) => slider.value),
  );
  return Math.min(band.to, Math.max(band.from, score)) - score;
}

/** Nothing has gone out yet at these steps, so a rule may still take the item away. */
const NOT_SENT = ["", "New", "Written", "Ready"];

export function fromItem(pipeline: PipelineKey, item: Omit<Item, "index">): Candidate {
  const text = [item.name, item.sub, item.role, item.why, item.fit, item.closes && "closes"]
    .filter(Boolean)
    .join(". ");
  const marks = marksFor(pipeline, item.name, text);
  return {
    name: item.name,
    sub: item.role ?? "",
    text,
    marks,
    safe: !NOT_SENT.includes(item.stage ?? ""),
    lift: liftFor(pipeline, item, marks),
  };
}

/** The parts of the market, which is what the rules put in order in the market pipeline. */
export const marketParts = (): Candidate[] =>
  DATA.map.rules.preview.map((name, index) => ({
    name,
    sub: "",
    text: name,
    marks: BEST[index] ?? [1, 1, 1, 1, 1],
    safe: false,
  }));

const MISSED_MARKS = [
  [1, 1, 1, 1, 2.4],
  [1, 1, 1, 2.4, 1],
  [1, 2, 1, 1, 1],
];

/** The ones that just missed the list. They come in when a rule moves far enough. */
export const missedOnes = (pipeline: PipelineKey): Candidate[] =>
  EXTRAS[pipeline].closeCalls.map((call, index) => ({
    name: call.name,
    sub: "",
    text: `${call.name}. ${call.why}`,
    marks: MISSED_MARKS[index] ?? [1, 1, 1, 1, 1],
    safe: false,
  }));

export function scoreOf(marks: number[], values: number[]): number {
  const weights = values.map((value) => (value <= 1 ? 0 : value));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total === 0) return 0;
  return marks.reduce((sum, mark, index) => sum + mark * (weights[index] ?? 0), 0) / total;
}

/** How well it matches these rules, from 0 to 5. Every page that ranks uses this one. */
export function fitScore({ marks, lift = 0 }: Candidate, rules: Rules): number {
  const score = scoreOf(marks, rules.values);
  return score === 0 ? 0 : Math.min(5, Math.max(0, score + lift));
}

export function inList(candidate: Candidate, rules: Rules): boolean {
  if (candidate.safe) return true;
  if (rules.letIn.includes(candidate.name)) return true;
  if (rules.keptOut.includes(candidate.name)) return false;
  if (blockedBy(rules.never, candidate.text)) return false;
  return (
    rules.values.every((value) => value <= 1) || scoreOf(candidate.marks, rules.values) >= LINE
  );
}

export function inOrder(candidates: Candidate[], rules: Rules) {
  return candidates
    .map((candidate, index) => ({
      candidate,
      index,
      score: fitScore(candidate, rules),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
}

/** What the changed rules do to these ones, next to the rules in use now. */
export function previewRules(candidates: Candidate[], saved: Rules, next: Rules): Preview {
  const before = inOrder(candidates, saved)
    .filter((entry) => inList(entry.candidate, saved))
    .map((entry) => entry.candidate.name);
  const ranked = inOrder(candidates, next).map(({ candidate, score }) => ({
    ...candidate,
    score,
    inList: inList(candidate, next),
    moved: 0,
  }));
  const rows = ranked
    .filter((entry) => entry.inList)
    .map((entry, index) => {
      const was = before.indexOf(entry.name);
      return { ...entry, moved: was < 0 ? 0 : was - index };
    });
  return {
    rows,
    enters: rows.filter((entry) => !before.includes(entry.name)),
    leaves: ranked.filter((entry) => !entry.inList && before.includes(entry.name)),
    stays: rows.filter((entry) => entry.safe && blockedBy(next.never, entry.text)),
  };
}

/** How many would not be here without the first two rules. */
export function thanksToFirstTwo(
  candidates: Candidate[],
  rules: Rules,
): { count: number; all: number } {
  const without = { ...rules, values: rules.values.map((value, index) => (index < 2 ? 1 : value)) };
  const here = candidates.filter((entry) => inList(entry, rules));
  return { count: here.filter((entry) => !inList(entry, without)).length, all: here.length };
}

const NEGATIVE = /\b(not|no|never|skip|without|leave out|less|ignore|do not|don't|hate|avoid)\b/i;
const ONLY = /\b(only|most|very|always|must)\b/i;

export type Said =
  | { kind: "slider"; index: number; value: number }
  | { kind: "never"; text: string }
  | { kind: "none" };

/** Reads one sentence: "small teams matter most" moves a slider, "skip hotels" leaves hotels out. */
export function readRule(pipeline: PipelineKey, said: string, values: number[]): Said {
  const words = plain(said).filter((word) => word.length > 2 && !SMALL.has(word));
  const names = DATA[pipeline].rules.sliders.map((slider) => slider.name);
  const against = NEGATIVE.test(said);
  const hits = names.map(
    (name) => plain(name).filter((word) => word.length > 2 && words.includes(word)).length,
  );
  const best = Math.max(...hits);
  if (best > 0) {
    const index = hits.indexOf(best);
    const now = values[index] ?? 3;
    if (against)
      return { kind: "slider", index, value: /\b(less)\b/i.test(said) ? Math.max(1, now - 1) : 1 };
    return { kind: "slider", index, value: ONLY.test(said) ? 5 : Math.min(5, now + 1) };
  }
  if (!against) return { kind: "none" };
  const subject = said
    .replace(
      /\b(please|skip|leave out|avoid|ignore|no|never|without|i|we|do not|don't|want|hate|show|me|any|all)\b/gi,
      " ",
    )
    .replace(/\b(is|are|was|were)\b.*$/i, " ")
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!subject) return { kind: "none" };
  return { kind: "never", text: subject.charAt(0).toUpperCase() + subject.slice(1) };
}
