import { isExample } from "./setup-facts";
import { gateFor, guessPipeline, problemWith } from "./setup-guess";
import type { Problem } from "./setup-guess";
import { ME_FACT, meFromBefore } from "./setup-known";
import { hasRun, patchRun, runs, startRun } from "./setup-run";
import { saidFacts } from "./setup-said";
import { knownSites, patchSetup, setupStore, startsLeft } from "./setup-store";
import type { AddedFile } from "./setup-store";
import type { PipelineKey } from "./types";

export type Begin =
  { started: PipelineKey } | { started: null; why: Exclude<Problem, ""> | "empty" | "limit" };

export interface Request {
  text: string;
  picked: PipelineKey | null;
  file: AddedFile | null;
  /** True when an earlier pipeline already told us who the person is. */
  known?: boolean;
}

/**
 * Starts the work on what the person typed, or says what is still missing. The same words again
 * open the work that is there, with every answer the person changed.
 */
export function begin(request: Request, email: string, now: number): Begin {
  const setup = setupStore.get();
  const text = request.text.trim();
  if (!text && !request.file) return { started: null, why: "empty" };
  const picked = request.picked ?? (request.file ? (guessPipeline(text) ?? "job") : null);
  const problem = problemWith(text, picked, knownSites(email));
  if (problem) return { started: null, why: problem };
  const pipeline = picked ?? guessPipeline(text);
  if (!pipeline) return { started: null, why: "vague" };
  const file = request.file?.name ?? "";
  const run = runs.of(pipeline).get();
  const same = hasRun(run) && run.text === text && run.file === file;
  if (!same && startsLeft(setup, now) === 0) return { started: null, why: "limit" };
  patchSetup({ text, typedAt: now, picked: pipeline, file: request.file });
  if (same) {
    patchSetup({ current: pipeline });
    return { started: pipeline };
  }
  const gate = gateFor(pipeline, text, Boolean(file));
  const place = ME_FACT[pipeline];
  const missing = place !== undefined && !saidFacts(pipeline, text)[place];
  const me =
    request.known && missing && !isExample(pipeline, { text, file }) ? meFromBefore(pipeline) : "";
  /** Meet people cannot write without knowing who writes, so it asks once when nobody said it. */
  const skip = request.known && gate === "nosite" && (pipeline !== "meet" || me !== "");
  startRun(pipeline, { text, file, gate: skip ? "" : gate });
  if (me && place !== undefined) patchRun(pipeline, { told: true, facts: { [place]: me } });
  return { started: pipeline };
}
