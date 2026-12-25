import { z } from "zod";

import { DATA } from "./data";
import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";
import { changeWork, log } from "./work";

const factSchema = z.object({
  id: z.string(),
  text: z.string(),
  from: z.string(),
  /** The person said this is not right, so nothing uses it. */
  wrong: z.boolean(),
});
export type Fact = z.infer<typeof factSchema>;

const knowsSchema = z.object({
  told: z.array(factSchema),
  read: z.array(factSchema),
  guess: z.array(factSchema),
});
export type Knows = z.infer<typeof knowsSchema>;
export type FactGroup = "told" | "read" | "guess";

export const FACT_GROUPS: { key: FactGroup; icon: string; title: string; note: string }[] = [
  { key: "told", icon: "user", title: "You told us", note: "Always wins" },
  { key: "read", icon: "file", title: "We read it", note: "Checked every week" },
  { key: "guess", icon: "q", title: "Our guess", note: "Tell us if it is true" },
];

const factsOf = (pipeline: PipelineKey, group: number): Fact[] =>
  (DATA[pipeline].knows[group]?.facts ?? []).map((fact, index) => ({
    ...fact,
    id: `${FACT_GROUPS[group]?.key ?? "told"}-${index}`,
    wrong: false,
  }));

export const knowsStores = perPipeline<Knows>("knows", knowsSchema, (pipeline) => ({
  told: factsOf(pipeline, 0),
  read: factsOf(pipeline, 1),
  guess: factsOf(pipeline, 2),
}));

export const countFacts = (knows: Knows) =>
  [...knows.told, ...knows.read, ...knows.guess].filter((fact) => !fact.wrong).length;

const newId = (knows: Knows) => {
  const numbers = knows.told.map((fact) => Number(fact.id.split("-").at(-1)) || 0);
  return `told-${Math.max(0, ...numbers) + 1}`;
};

export const addTold = (knows: Knows, text: string, from: string): Knows => ({
  ...knows,
  told: [{ id: newId(knows), text, from, wrong: false }, ...knows.told],
});

function change(
  pipeline: PipelineKey,
  title: string,
  detail: string,
  next: (knows: Knows) => Knows,
): () => void {
  const undoFacts = knowsStores.change(pipeline, next);
  const undoLog = changeWork(pipeline, (work) => log(work, title, detail));
  return () => {
    undoFacts();
    undoLog();
  };
}

export const addFact = (pipeline: PipelineKey, text: string) =>
  change(pipeline, "You told us something new", text, (knows) => addTold(knows, text, "Today"));

/** New words from the person count as told, whoever found the fact first. */
export function rewriteFact(pipeline: PipelineKey, group: FactGroup, fact: Fact, text: string) {
  return change(pipeline, "You changed what we know", text, (knows) =>
    group === "told"
      ? {
          ...knows,
          told: knows.told.map((entry) =>
            entry.id === fact.id ? { ...entry, text, from: "Today", wrong: false } : entry,
          ),
        }
      : addTold(
          { ...knows, [group]: knows[group].filter((entry) => entry.id !== fact.id) },
          text,
          "Today, you changed it",
        ),
  );
}

export const forgetFact = (pipeline: PipelineKey, group: FactGroup, fact: Fact) =>
  change(pipeline, "You asked us to forget", fact.text, (knows) => ({
    ...knows,
    [group]: knows[group].filter((entry) => entry.id !== fact.id),
  }));

export const confirmGuess = (pipeline: PipelineKey, fact: Fact) =>
  change(pipeline, "You said our guess is true", fact.text, (knows) =>
    addTold(
      { ...knows, guess: knows.guess.filter((entry) => entry.id !== fact.id) },
      fact.text,
      "Today, you said it is true",
    ),
  );

export const markWrong = (pipeline: PipelineKey, group: FactGroup, fact: Fact, wrong: boolean) =>
  change(
    pipeline,
    wrong ? "You said this is wrong" : "You said this is right after all",
    fact.text,
    (knows) => ({
      ...knows,
      [group]: knows[group].map((entry) => (entry.id === fact.id ? { ...entry, wrong } : entry)),
    }),
  );

export function factsAsText(knows: Knows): string {
  return FACT_GROUPS.map(({ key, title }) =>
    [
      title,
      ...knows[key].map(
        (fact) => `- ${fact.text} (${fact.from})${fact.wrong ? " Marked as wrong, not used" : ""}`,
      ),
    ].join("\n"),
  ).join("\n\n");
}
