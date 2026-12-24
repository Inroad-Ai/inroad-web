import { z } from "zod";

import { perPipeline } from "./per-pipeline";
import type { PipelineKey } from "./types";

const FIRST: Record<PipelineKey, string[]> = {
  find: ["chat"],
  job: ["test"],
  meet: ["data"],
  map: ["price"],
};
const KEPT = 5;

export const recentSearches = perPipeline<string[]>(
  "searches",
  z.array(z.string()),
  (pipeline) => FIRST[pipeline],
);

/** Keeps what was searched, newest first. */
export function keepSearch(pipeline: PipelineKey, typed: string): void {
  const word = typed.trim();
  if (word.length < 2) return;
  recentSearches.change(pipeline, (words) => [
    word,
    ...words.filter((old) => old.toLowerCase() !== word.toLowerCase()).slice(0, KEPT - 1),
  ]);
}

export const forgetSearches = (pipeline: PipelineKey) => recentSearches.change(pipeline, () => []);
