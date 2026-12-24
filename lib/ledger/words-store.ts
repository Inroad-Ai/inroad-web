import { z } from "zod";

import { EXTRAS } from "./data";
import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";
import { TONES } from "./words-example";
import type { WordRules } from "./words-example";
import { changeWork, log } from "./work";

const wordsSchema = z.object({
  short: z.boolean(),
  theirWords: z.boolean(),
  freeTime: z.boolean(),
  warm: z.boolean(),
  noFriday: z.boolean(),
  tone: z.enum(TONES),
  avoid: z.array(z.object({ word: z.string(), instead: z.string() })),
  own: z.array(z.string()),
  hello: z.string(),
  goodbye: z.string(),
  /** Emails the person pasted for us to learn from. */
  pasted: z.number(),
  taught: z.array(z.object({ before: z.string(), after: z.string(), note: z.string() })),
});
export type Words = z.infer<typeof wordsSchema>;

export const wordsStores = perPipeline<Words>("words", wordsSchema, (pipeline) => ({
  short: true,
  theirWords: true,
  freeTime: false,
  warm: false,
  noFriday: true,
  tone: "Like me",
  avoid: [],
  own: [],
  hello: "",
  goodbye: "",
  pasted: 0,
  taught: EXTRAS[pipeline].beforeAfter,
}));

/** Without any rule: the longer text, in our own order. */
export const NO_RULES: WordRules = {
  short: false,
  theirWords: false,
  freeTime: false,
  warm: true,
  noFriday: false,
  tone: "Formal",
  avoid: [],
  own: [],
  hello: "",
  goodbye: "",
};

/** Saves a change and writes it in History. */
export function changeWords(
  pipeline: PipelineKey,
  change: Partial<Words>,
  detail: string,
): () => void {
  const undoWords = wordsStores.change(pipeline, (words) => ({ ...words, ...change }));
  const undoLog = changeWork(pipeline, (work) => log(work, "You changed how we write", detail));
  return () => {
    undoWords();
    undoLog();
  };
}
