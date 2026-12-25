import { z } from "zod";

import { matchAnswer } from "./facts-answers";
import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";
import { changeWork, log } from "./work";

const homeSchema = z.object({
  /** Next steps the person put off, with the time they come back. */
  later: z.array(z.object({ id: z.string(), name: z.string(), when: z.string() })),
  /** Next steps that are done by looking at them. */
  seen: z.array(z.string()),
  /** What the person answered, by question. */
  answers: z.record(z.string(), z.string()),
});
export type HomeNotes = z.infer<typeof homeSchema>;

export const homeStores = perPipeline<HomeNotes>("home", homeSchema, () => ({
  later: [],
  seen: [],
  answers: {},
}));

export function putOff(pipeline: PipelineKey, id: string, name: string, when: string): () => void {
  const undoWork = changeWork(pipeline, (work) => ({ ...work, heroLater: when }));
  const undoNotes = homeStores.change(pipeline, (notes) => ({
    ...notes,
    later: [...notes.later.filter((entry) => entry.id !== id), { id, name, when }],
  }));
  return () => {
    undoWork();
    undoNotes();
  };
}

export function bringBack(pipeline: PipelineKey, id: string): void {
  homeStores.change(pipeline, (notes) => ({
    ...notes,
    later: notes.later.filter((entry) => entry.id !== id),
  }));
  changeWork(pipeline, (work) => ({ ...work, heroLater: "" }));
}

export function markSeen(pipeline: PipelineKey, id: string): void {
  homeStores.change(pipeline, (notes) =>
    notes.seen.includes(id) ? notes : { ...notes, seen: [...notes.seen, id] },
  );
}

export function saveAnswer(pipeline: PipelineKey, question: string, answer: string): () => void {
  const undoWork = changeWork(pipeline, (work) =>
    log(work, "You answered a question", `${question} ${answer}`),
  );
  const undoNotes = homeStores.change(pipeline, (notes) => ({
    ...notes,
    answers: { ...notes.answers, [question]: answer },
  }));
  const undoFacts = matchAnswer(pipeline, question, answer);
  return () => {
    undoWork();
    undoNotes();
    undoFacts();
  };
}
