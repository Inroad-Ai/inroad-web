import { z } from "zod";

import { perPipeline } from "./per-pipeline";
import { factAt, whereAsked } from "./setup-facts";
import { fittingRows, rankRows, WHERE_FACT } from "./setup-rows";
import type { RowChoice } from "./setup-rows";
import { reasonIndex, saidFacts } from "./setup-said";
import { dayOf, setupStore } from "./setup-store";
import type { PipelineKey } from "./types";

/** Seconds from the first page we open to the first message being written. */
export const END = 12;
/** Where the work picks up again when a choice changes who we look for. */
export const SEARCH_AT = 3.2;

const letterSchema = z.object({
  tone: z.enum(["", "Shorter", "Warmer"]),
  added: z.array(z.string()),
  removed: z.array(z.string()),
  subject: z.string(),
  /** The text after editing by hand. Null while it is as we wrote it. */
  edited: z.string().nullable(),
  reason: z.string(),
  copied: z.boolean(),
});
export type Letter = z.infer<typeof letterSchema>;
export const NEW_LETTER: Letter = {
  tone: "",
  added: [],
  removed: [],
  subject: "",
  edited: null,
  reason: "",
  copied: false,
};

const requestSchema = z.object({
  text: z.string(),
  file: z.string(),
  facts: z.record(z.string(), z.string()),
  first: z.string(),
  words: z.string(),
  off: z.array(z.number()),
  kept: z.array(z.number()),
  out: z.array(z.number()),
  why: z.number(),
});
const runSchema = requestSchema.extend({
  /** Zero until the work starts. */
  startedAt: z.number(),
  /** Seconds that were already done when startedAt was set. */
  base: z.number(),
  halt: z
    .object({ why: z.enum(["stopped", "offline", "nosite", "blocked"]), at: z.number() })
    .nullable(),
  /** The row whose message the person opened. Below zero the first result is open. */
  at: z.number(),
  letters: z.record(z.string(), letterSchema),
  /** The person answered two questions because there was nothing we could read. */
  told: z.boolean(),
  /** A short list is fine as it is. */
  enough: z.boolean(),
  emailMe: z.boolean(),
  tellMe: z.boolean(),
  earlier: requestSchema.nullable(),
});
export type Run = z.infer<typeof runSchema>;
export type HaltReason = NonNullable<Run["halt"]>["why"];

const EMPTY: Run = {
  text: "",
  file: "",
  facts: {},
  first: "",
  words: "",
  off: [],
  kept: [],
  out: [],
  why: 0,
  startedAt: 0,
  base: 0,
  halt: null,
  at: -1,
  letters: {},
  told: false,
  enough: false,
  emailMe: false,
  tellMe: false,
  earlier: null,
};

export const runs = perPipeline("setup-run", runSchema, () => EMPTY);

/** How far the work is, in seconds. It only depends on the clock, so leaving does not stop it. */
export function progressAt(run: Run, now: number): number {
  if (run.halt) return run.halt.at;
  if (!run.startedAt) return 0;
  return Math.min(END, Math.max(run.base, run.base + (now - run.startedAt) / 1000));
}

export const isRunning = (run: Run, now: number) =>
  run.startedAt > 0 && !run.halt && progressAt(run, now) < END;

export const hasRun = (run: Run) => run.startedAt > 0;

export function beginRun(
  run: Run,
  request: { text: string; file: string; gate: "" | "nosite" | "blocked" },
  now: number,
): Run {
  const { text, file, facts, first, words, off, kept, out, why } = run;
  return {
    ...EMPTY,
    text: request.text,
    file: request.file,
    startedAt: now,
    halt: request.gate ? { why: request.gate, at: request.gate === "blocked" ? 1 : 0 } : null,
    letters: run.letters,
    earlier: hasRun(run) ? { text, file, facts, first, words, off, kept, out, why } : run.earlier,
  };
}

export const haltRun = (run: Run, why: HaltReason, now: number): Run => ({
  ...run,
  halt: { why, at: progressAt(run, now) },
});

export const continueFrom = (run: Run, seconds: number, now: number): Run => ({
  ...run,
  halt: null,
  base: seconds,
  startedAt: now,
});

export function startRun(pipeline: PipelineKey, request: Parameters<typeof beginRun>[1]): void {
  const now = Date.now();
  const reason = pipeline === "meet" ? (saidFacts("meet", request.text)[2] ?? "") : "";
  runs.of(pipeline).set((run) => ({
    ...beginRun(run, request, now),
    why: Math.max(0, reasonIndex(reason)),
  }));
  setupStore.set((setup) => {
    const today = dayOf(now);
    const count = setup.starts.day === today ? setup.starts.count + 1 : 1;
    return { ...setup, current: pipeline, picked: pipeline, starts: { day: today, count } };
  });
}

/** Saves a choice and does the part of the work it touches again. Returns the way back. */
export function changeAndSearch(
  pipeline: PipelineKey,
  part: Partial<Run>,
  from = SEARCH_AT,
): () => void {
  const now = Date.now();
  const back = runs.change(pipeline, (run) => {
    const done = run.startedAt ? progressAt(run, now) : END;
    return continueFrom({ ...run, ...part }, Math.min(done, from), now);
  });
  return back;
}

export const patchRun = (pipeline: PipelineKey, part: Partial<Run>) =>
  runs.change(pipeline, (run) => ({ ...run, ...part }));

export function patchLetter(pipeline: PipelineKey, row: number, part: Partial<Letter>): () => void {
  return runs.change(pipeline, (run) => ({
    ...run,
    letters: {
      ...run.letters,
      [row]: { ...(run.letters[row] ?? NEW_LETTER), ...part },
    },
  }));
}

/** Opens the earlier request again and keeps this one in its place. */
export function swapRequests(pipeline: PipelineKey): void {
  runs.of(pipeline).set((run) => {
    if (!run.earlier) return run;
    const { text, file, facts, first, words, off, kept, out, why } = run;
    return {
      ...continueFrom({ ...run, ...run.earlier }, SEARCH_AT, Date.now()),
      earlier: { text, file, facts, first, words, off, kept, out, why },
    };
  });
}

export const factValue = (pipeline: PipelineKey, run: Run, index: number): string =>
  factAt(pipeline, run, index).value;

export const rowChoice = (pipeline: PipelineKey, run: Run): RowChoice => ({
  where: whereAsked(pipeline, run),
  first: run.first,
  words: run.words,
  off: run.off,
  kept: run.kept,
  out: run.out,
});

/** The results to show, best match for the person's own words first. */
export function resultRows(pipeline: PipelineKey, run: Run): number[] {
  const words = Object.entries(run.facts)
    .filter(([index]) => Number(index) !== WHERE_FACT[pipeline])
    .map(([, value]) => value)
    .join(" ");
  return rankRows(pipeline, fittingRows(pipeline, rowChoice(pipeline, run)), words, run.why);
}
