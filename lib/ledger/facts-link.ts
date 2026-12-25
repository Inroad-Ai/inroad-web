import { DATA, INFO } from "./data";
import { addTold, knowsStores } from "./knows-store";
import type { Fact, Knows } from "./knows-store";
import { rulesStores } from "./rules-store";
import type { Rules } from "./rules-preview";
import type { PipelineKey } from "./types";
import { changeWords, wordsStores } from "./words-store";
import type { Words } from "./words-store";

type LinkedRule = "noFriday" | "short";

/** A fact that is also a writing rule. When one goes, the other goes too. */
const SAYS: Record<LinkedRule, RegExp> = {
  noFriday: /\b(no|not|never)\b.*\bfridays?\b/i,
  short: /\byou (like|write|want|prefer) short\b/i,
};
const LINKED: LinkedRule[] = ["noFriday", "short"];

const inUse = (knows: Knows): Fact[] =>
  [...knows.told, ...knows.read, ...knows.guess].filter((fact) => !fact.wrong);

/** The fact in use that is the reason for a writing rule. */
export const reasonFor = (knows: Knows, rule: LinkedRule): Fact | undefined =>
  inUse(knows).find((fact) => SAYS[rule].test(fact.text));

const fridayFact = (pipeline: PipelineKey) => `No ${INFO[pipeline].draftWord}s on Friday`;

const leftOut = (name: string) => `no ${name.toLowerCase()}`;
const told = (knows: Knows, text: string) =>
  knows.told.some((fact) => !fact.wrong && fact.text.toLowerCase() === text);
/** Things to leave out that are also on the page of facts, such as "No unpaid work". */
const linkedNever = (pipeline: PipelineKey) =>
  DATA[pipeline].rules.never.filter((name) =>
    DATA[pipeline].knows[0]?.facts.some((fact) => fact.text.toLowerCase() === leftOut(name)),
  );

function follow(pipeline: PipelineKey, before: Knows, after: Knows): () => void {
  const undo: (() => void)[] = [];
  for (const rule of LINKED) {
    const had = Boolean(reasonFor(before, rule));
    const has = Boolean(reasonFor(after, rule));
    if (had !== has) {
      undo.push(wordsStores.change(pipeline, (words) => ({ ...words, [rule]: has })));
    }
  }
  for (const name of linkedNever(pipeline)) {
    const has = told(after, leftOut(name));
    if (told(before, leftOut(name)) === has) continue;
    const change = (rules: Rules): Rules => {
      const rest = rules.never.filter((entry) => entry !== name);
      return { ...rules, never: has ? [...rest, name] : rest };
    };
    undo.push(
      rulesStores.change(pipeline, (state) => ({
        ...state,
        saved: change(state.saved),
        draft: state.draft && change(state.draft),
      })),
    );
  }
  return () => undo.toReversed().forEach((step) => step());
}

export interface LinkedChange {
  undo: () => void;
  /** True when a rule on another page changed with the fact. */
  rules: boolean;
}

/** Changes a fact, and with it the rules that came from it. One undo takes back both. */
export function changeFacts(pipeline: PipelineKey, change: () => () => void): LinkedChange {
  const store = knowsStores.of(pipeline);
  const words = wordsStores.of(pipeline).get();
  const rules = rulesStores.of(pipeline).get();
  const before = store.get();
  const undoFact = change();
  const undoRules = follow(pipeline, before, store.get());
  return {
    undo: () => {
      undoRules();
      undoFact();
    },
    rules: words !== wordsStores.of(pipeline).get() || rules !== rulesStores.of(pipeline).get(),
  };
}

function setFact(pipeline: PipelineKey, rule: LinkedRule, on: boolean): () => void {
  const says = (fact: Fact) => SAYS[rule].test(fact.text);
  return knowsStores.change(pipeline, (knows) => {
    if (!on) {
      const wrong = (facts: Fact[]) =>
        facts.map((fact) => (says(fact) ? { ...fact, wrong: true } : fact));
      return {
        told: knows.told.filter((fact) => !says(fact)),
        read: wrong(knows.read),
        guess: wrong(knows.guess),
      };
    }
    if (reasonFor(knows, rule)) return knows;
    const right = (facts: Fact[]) =>
      facts.map((fact) => (says(fact) ? { ...fact, wrong: false } : fact));
    const next = { told: right(knows.told), read: right(knows.read), guess: right(knows.guess) };
    return reasonFor(next, rule) || rule !== "noFriday"
      ? next
      : addTold(next, fridayFact(pipeline), "Today");
  });
}

/** Changes how we write, and the facts that say the same. */
export function changeWordsAndFacts(
  pipeline: PipelineKey,
  change: Partial<Words>,
  detail: string,
): () => void {
  const now = wordsStores.of(pipeline).get();
  const undoFacts = LINKED.flatMap((rule) => {
    const on = change[rule];
    return on === undefined || on === now[rule] ? [] : [setFact(pipeline, rule, on)];
  });
  const undoWords = changeWords(pipeline, change, detail);
  return () => {
    undoWords();
    undoFacts.toReversed().forEach((step) => step());
  };
}

/** After the rules for choosing changed: "No unpaid work" is a fact only while it is a rule. */
export function matchNever(pipeline: PipelineKey): () => void {
  const { never } = rulesStores.of(pipeline).get().saved;
  return knowsStores.change(pipeline, (knows) =>
    linkedNever(pipeline).reduce((next, name) => {
      const text = leftOut(name);
      if (never.includes(name) === told(next, text)) return next;
      const rest = {
        ...next,
        told: next.told.filter((fact) => fact.text.toLowerCase() !== text),
      };
      return never.includes(name)
        ? addTold(rest, text.charAt(0).toUpperCase() + text.slice(1), "Today")
        : rest;
    }, knows),
  );
}
