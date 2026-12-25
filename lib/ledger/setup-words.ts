import { guessPipeline } from "./setup-guess";
import type { GoalDraft } from "./setup-seeds";
import type { PipelineKey } from "./types";

/** The pipeline the kept words were written for. Null when the words do not say. */
export const ownerOf = ({ text, picked, file }: GoalDraft): PipelineKey | null =>
  picked ?? guessPipeline(text) ?? (file ? "job" : null);

/** What the box holds for a pipeline. Words written for another one do not move under it. */
export function wordsFor(kept: GoalDraft, pipeline: PipelineKey): GoalDraft {
  const owner = ownerOf(kept);
  if (owner !== null && owner !== pipeline) return { text: "", picked: pipeline, file: null };
  return { text: kept.text, picked: pipeline, file: kept.file };
}

/** The pipeline that starts. A pick always wins, and only without one do the words decide. */
export const startsAs = (
  { text, picked, file }: GoalDraft,
  shown: PipelineKey | null,
): PipelineKey | null => picked ?? guessPipeline(text) ?? (file ? "job" : shown);
