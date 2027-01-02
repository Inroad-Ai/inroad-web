import { MIN_GOAL_LENGTH } from "@/lib/journeys/goals";
import type { JourneyKey } from "@/lib/workspace/types";

/** The start of a sentence for each pipeline, left open for the person to finish. */
export const STARTERS: Record<JourneyKey, string> = {
  job_seeker: "Find a job as ",
  founder: "Find customers for ",
  explore: "Explore the market for ",
  meet_people: "Meet people who ",
  general: "",
};

/**
 * What the box says once a pipeline is picked. A sentence long enough to be a goal is kept as it
 * is. A shorter one becomes the pipeline's starter: it replaces the words when they are only the
 * start of it ("meet"), and leads into them otherwise ("climate" becomes "Explore the market for
 * climate").
 */
export function withStarter(text: string, journey: JourneyKey): string {
  const starter = STARTERS[journey];
  const trimmed = text.trim();
  if (!starter || trimmed.length >= MIN_GOAL_LENGTH) return text;
  if (!trimmed || starter.toLowerCase().startsWith(trimmed.toLowerCase())) return starter;
  return `${starter}${trimmed}`;
}

/** How many more characters the sentence needs before it can be added; 0 once it is long enough. */
export function charactersShort(text: string): number {
  return Math.max(0, MIN_GOAL_LENGTH - text.trim().length);
}
