import { DATA, EXTRAS } from "./data";
import { lastName, plain } from "./rules-preview";
import type { PipelineKey } from "./types";

/** One change that a sentence asks for. */
export type RuleStep =
  | { kind: "slider"; index: number; name: string; value: number; was: number }
  | { kind: "never"; text: string }
  /** Something we do not count yet, asked for by its name. */
  | { kind: "in"; text: string };

export interface RulesSaid {
  steps: RuleStep[];
  /** The parts we did not understand, in the person's own words. */
  missed: string[];
  /** A word that fits more than one rule, with the rules it fits. */
  unsure: { word: string; names: string[] }[];
}

type Wish = "off" | "least" | "little" | "less" | "most" | "more" | "yes";

const NOT_SHORT = /\b(do|does|is|are|was|were|should|can)(?:n['’]?t)\b/gi;
/** "Do not ignore X" asks for X, so it is read before "ignore". */
const KEEP = /\b(?:not|never) (?:ignore|skip|leave out|forget|avoid|hide|exclude)\b/i;
const LESS =
  /\bnot (?:so|that|as|very|really|the most|too)\b|\bless\b|\bnot \w+ (?:so |as |that |very )?much\b/i;
const OFF =
  /\b(?:ignore|skip|leave out|avoid|hide|exclude|remove|drop|hate|without|never|not (?:worth|important|interesting|relevant|useful|needed|matter|count|want|show|like|need|care|use|include|add|look|write|for (?:me|us))|no (?!idea|problem|one\b|doubt|matter))/i;
const YES =
  /\b(?:important|matters?|prefer|like|love|want|need|care|count|look for|looking for|focus|show)\b/i;
const NO_WORD = /\b(?:not|never|no)\b/i;

const WISHES: [Wish, RegExp][] = [
  ["yes", KEEP],
  ["less", LESS],
  ["least", /\bleast\b/i],
  ["off", OFF],
  ["little", /\ba (?:little|bit)\b/i],
  ["most", /\b(?:most|very|only|must|always|above all|really|a lot)\b/i],
  ["more", /\bmore\b/i],
];

function wishIn(text: string): Wish | null {
  const said = text.replace(/\bat least\b|\bnot only\b/gi, " ");
  const found = WISHES.find(([, words]) => words.test(said))?.[0];
  if (found) return found;
  return YES.test(said) && !NO_WORD.test(said) ? "yes" : null;
}

const levelFor = (wish: Wish, now: number): number =>
  ({
    off: 1,
    least: Math.min(now, 2),
    little: 2,
    less: Math.max(1, now - 1),
    more: Math.min(5, now + 1),
    yes: Math.max(now, 4),
    most: 5,
  })[wish];

/** Words that say what to do, or nothing at all. The rest of a sentence is what it is about. */
const TALK = new Set(
  `a about above add all also always am an and any are as at avoid be bit but by can care count do
  does drop else exclude first focus for forget from give has have hate hide how i if ignore
  important in include interesting is it just least leave less like little look looking lot love
  make matter me more most much must my need needed never no not of on only or our out please
  prefer put really relevant remove rule say set should show skip so some that the their them
  then there they thing this to today too up use useful very want was we were what who will with
  without work worth would write you your`
    .split(/\s+/)
    .map((word) => plain(word)[0] ?? word),
);
/** What a list is made of. It says nothing about which rule somebody means. */
const UNITS = new Set(["company", "job", "person", "people", "role", "part", "market"]);
const SAME: Record<string, string> = {
  pay: "paid",
  salary: "paid",
  hire: "hiring",
  funding: "money",
  startup: "company",
  nearby: "near",
};
const topic = (text: string): string[] =>
  plain(text)
    .map((word) => SAME[word] ?? word)
    .filter((word) => !TALK.has(word));

interface Found {
  index: number;
  all: boolean;
}

/** The rules that a part of the sentence is about. More than one when we cannot tell. */
function rulesIn(text: string, names: string[]): Found[] {
  const said = [...new Set(topic(text))];
  const found = names.flatMap((name, index) => {
    const words = topic(name);
    const hits = words.filter((word) => said.includes(word)).length;
    const extra = said.filter((word) => !words.includes(word) && !UNITS.has(word)).length;
    return hits > extra ? [{ index, hits, all: hits === words.length }] : [];
  });
  const whole = found.filter((entry) => entry.all);
  const from = whole.length ? whole : found;
  const most = Math.max(...from.map((entry) => entry.hits));
  return from.filter((entry) => entry.hits === most);
}

const AFTER = /\b(?:is|are|was|were|does|do) (?:not|less|the least)\b.*$|\bnot for (?:me|us)\b.*$/i;
const BEFORE =
  /^.*?\b(?:ignore|skip|leave out|avoid|hide|exclude|remove|drop|hate|without|never|no|not)\b(?: (?:want|show|like|need|care about|care|use|include|add|look at|look for|look|write to|write|count|me|us|any|all|to|see|the|with|more|about))*/i;
const EMPTY = /^(?:it|this|that|them|these|those|everything|anything|nothing|something|all|sure)$/i;

/** What to leave out, in the person's words. Empty when they did not name a thing. */
function subjects(text: string): string[] {
  const start = text.replace(/^(?:please|and|also|just)\s+/i, "").trim();
  const after = start.replace(AFTER, "").trim();
  const thing =
    after && after !== start && !/^(?:i|we|you)$/i.test(after) ? after : start.replace(BEFORE, "");
  return thing
    .split(/\bor\b/i)
    .map((part) =>
      part
        .replace(/[^\p{L}\p{N}' -]/gu, " ")
        .replace(/\b(?:at all|any more|anymore|please|either|too)\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((part) => part && !EMPTY.test(part) && topic(part).length > 0)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1));
}

interface Part {
  text: string;
  wish: Wish | null;
  /** The thing comes first, as in "news matters most". */
  thingFirst: boolean;
}

const readPart = (text: string): Part => {
  const wish = wishIn(text);
  const start = topic(text.split(/\s+/).slice(0, 2).join(" "));
  return { text, wish, thingFirst: wish !== null && start.length > 0 && !BEFORE_VERB.test(text) };
};
const BEFORE_VERB =
  /^(?:please )?(?:(?:i|we) )?(?:do not |never )?(?:ignore|skip|leave|avoid|hide|exclude|remove|drop|hate|show|count|prefer|want|like|love|focus|look|need|no|only|less|more)\b/i;

/**
 * "Ignore news and jobs" says it once for both, and so does "news and jobs matter most". A part
 * without a wish of its own takes the one before it, or the one after when the things come first.
 */
function shareWishes(clauses: Part[][]): Part[] {
  let last: Wish | null = null;
  const done: Part[] = [];
  for (const parts of clauses) {
    let own: Wish | null = null;
    parts.forEach((part, at) => {
      const next = parts.slice(at + 1).find((entry) => entry.wish);
      const wish = part.wish ?? own ?? (next?.thingFirst ? next.wish : null) ?? last;
      if (part.wish) own = part.wish;
      done.push({ ...part, wish });
    });
    last = own ?? done.at(-1)?.wish ?? null;
  }
  // "News, open jobs do not matter": nothing came before, so the first wish counts for them too.
  const first = done.find((part) => part.wish);
  return done.map((part) =>
    part.wish || !first?.thingFirst || done.indexOf(part) > done.indexOf(first)
      ? part
      : { ...part, wish: first.wish },
  );
}

/** "Everything but news" and "schools except one" ask for more than a rule can hold. */
const TOO_HARD = /\b(?:except|unless|if|(?:everything|anything|nothing|all) but)\b/i;

const outsideNamed = (pipeline: PipelineKey, text: string) => {
  const said = ` ${plain(text).join(" ")} `;
  return EXTRAS[pipeline].closeCalls.find(({ name }) =>
    said.includes(` ${plain(lastName(name)).join(" ")} `),
  )?.name;
};

/** Reads a sentence part by part. A part we do not understand changes nothing and is named. */
export function readRules(
  pipeline: PipelineKey,
  sentence: string,
  values: number[],
  names = DATA[pipeline].rules.sliders.map((slider) => slider.name),
): RulesSaid {
  const said: RulesSaid = { steps: [], missed: [], unsure: [] };
  const clean = sentence
    .replace(NOT_SHORT, "$1 not")
    .replace(/\bcannot\b/gi, "can not")
    .replace(/\s+/g, " ")
    .trim();
  if (TOO_HARD.test(clean)) return { ...said, missed: [clean] };
  const now = [...values];
  for (const half of clean.split(/\b(?:but|while)\b|[;.!?\n]+/i)) {
    const clauses = half
      .split(",")
      .map((clause) =>
        clause
          .split(/\band\b|\bthen\b/i)
          .map((part) => part.trim())
          .filter(Boolean)
          .map(readPart),
      )
      .filter((parts) => parts.length > 0);
    for (const { text, wish } of shareWishes(clauses)) {
      const about = text.replace(/\b(?:than|rather than|instead of)\b.*$/i, "");
      const rules = rulesIn(about, names);
      const [rule, other] = rules;
      if (rule && other) {
        const shared = topic(about).find((word) =>
          rules.every(({ index }) => topic(names[index] ?? "").includes(word)),
        );
        said.unsure.push({
          word: shared ?? about,
          names: rules.map(({ index }) => names[index] ?? ""),
        });
      } else if (rule && wish) {
        const was = now[rule.index] ?? 3;
        const value = levelFor(wish, was);
        now[rule.index] = value;
        said.steps.push({
          kind: "slider",
          index: rule.index,
          name: names[rule.index] ?? "",
          value,
          was,
        });
      } else {
        const things = wish === "off" ? subjects(text) : [];
        things.forEach((thing) => said.steps.push({ kind: "never", text: thing }));
        const outside = wish === "off" ? undefined : wish && outsideNamed(pipeline, about);
        if (outside) said.steps.push({ kind: "in", text: outside });
        if (!things.length && !outside) said.missed.push(text);
      }
    }
  }
  return said;
}

const listed = (names: string[]) => names.join(" or ");

/** What we say back: each change, and honestly which words changed nothing. */
export function answerFor(
  { steps, missed, unsure }: RulesSaid,
  levels: string[],
  never: string[],
  example: string,
): string {
  const has = (text: string) => never.some((entry) => entry.toLowerCase() === text.toLowerCase());
  const done = steps.map((step) => {
    if (step.kind === "never")
      return has(step.text) ? `${step.text}: already left out.` : `We now leave out: ${step.text}.`;
    if (step.kind === "in") return `We now count: ${step.text}.`;
    const level = (levels[step.value - 1] ?? "").toLowerCase();
    return step.value === step.was
      ? `${step.name}: already on “${level}”.`
      : `${step.name}: ${level}.`;
  });
  const unclear = [
    ...missed.map((text) => `We did not understand “${text}”.`),
    ...unsure.map(({ word, names }) => `“${word}” can mean ${listed(names)}. Say which one.`),
  ];
  if (!done.length) return [...unclear, `Nothing changed. Try “${example}”.`].join(" ");
  return [
    ...done,
    ...unclear,
    unclear.length ? "That part changed nothing." : "Look at the list before you save.",
  ].join(" ");
}
