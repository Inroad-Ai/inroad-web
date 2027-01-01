/** What a visitor chose and typed on the home page, as setup uses it. */

import type { JourneyId } from "@/lib/api-client/pending-paths";
import { websiteFrom } from "@/lib/founder/product";

import { PIPELINES } from "./pick";

/** The line about the person from what they typed on the home page. A bare web address is
 * their product's website: it belongs on the product screen, never in "what you do". */
export function aboutFromLanding(typed: string): string {
  const text = typed.trim();
  return websiteFrom(text) ? "" : text;
}

/** The pipeline picked on the home page, when setup can start it. Setup then asks for it
 * once: the goal question and the pipeline pick are both skipped. */
export function knownPipeline(
  picked: JourneyId | null,
  available: (id: string) => boolean,
): JourneyId | null {
  return picked && available(picked) ? picked : null;
}

export const pipelineName = (id: JourneyId): string =>
  PIPELINES.find((pipeline) => pipeline.id === id)?.name ?? "";

/** Pipelines whose first search never reads a resume, so step 1 does not ask for one. */
export const usesResume = (id: JourneyId | null): boolean => id !== "founder" && id !== "explore";
