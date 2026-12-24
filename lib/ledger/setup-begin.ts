import { gateFor, guessPipeline, problemWith } from "./setup-guess";
import type { Problem } from "./setup-guess";
import { startRun } from "./setup-run";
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

/** Starts the work on what the person typed, or says what is still missing. */
export function begin(request: Request, email: string, now: number): Begin {
  const setup = setupStore.get();
  const text = request.text.trim();
  if (!text && !request.file) return { started: null, why: "empty" };
  const picked = request.picked ?? (request.file ? (guessPipeline(text) ?? "job") : null);
  const problem = problemWith(text, picked, knownSites(email));
  if (problem) return { started: null, why: problem };
  if (startsLeft(setup, now) === 0) return { started: null, why: "limit" };
  const pipeline = picked ?? guessPipeline(text);
  if (!pipeline) return { started: null, why: "vague" };
  patchSetup({ text, typedAt: now, picked: pipeline, file: request.file });
  const file = request.file?.name ?? "";
  const gate = gateFor(pipeline, text, Boolean(file));
  startRun(pipeline, { text, file, gate: request.known && gate === "nosite" ? "" : gate });
  return { started: pipeline };
}
