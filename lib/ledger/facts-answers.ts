import { knowsStores } from "./knows-store";
import type { Fact, Knows } from "./knows-store";
import type { PipelineKey } from "./types";

const NO_NAMES = "Do not name other customers";
const NAMES = /^(do not name other customers|name only .+)$/i;

const rewrite = (facts: Fact[], says: RegExp, text: string) =>
  facts.map((fact) => (says.test(fact.text) ? { ...fact, text } : fact));
const doubt = (facts: Fact[], says: RegExp, wrong: boolean) =>
  facts.map((fact) => (says.test(fact.text) ? { ...fact, wrong } : fact));

/** Answers that would say the opposite of a fact, and what the fact becomes. */
const CLASHES: Record<string, (knows: Knows, answer: string) => Knows> = {
  "Who is your happiest customer?": (knows, answer) => ({
    ...knows,
    told: rewrite(
      knows.told,
      NAMES,
      !answer || /^(nobody|no one|none|no)\b/i.test(answer) ? NO_NAMES : `Name only ${answer}`,
    ),
  }),
  "Do you want to start something?": (knows, answer) => ({
    ...knows,
    guess: doubt(knows.guess, /want to start something/i, /^no\b/i.test(answer)),
  }),
  "Do you want to sell or to learn?": (knows, answer) => ({
    ...knows,
    guess: doubt(knows.guess, /want a job/i, /learn/i.test(answer)),
  }),
};

/** Keeps the facts true to an answer. An empty answer means the person took it back. */
export function matchAnswer(pipeline: PipelineKey, question: string, answer: string): () => void {
  const match = CLASHES[question];
  return match ? knowsStores.change(pipeline, (knows) => match(knows, answer.trim())) : () => {};
}
