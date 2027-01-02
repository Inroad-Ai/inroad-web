/** What a visitor chose and typed on the home page, as setup uses it. */

import type { JourneyId } from "@/lib/api-client/pending-paths";
import { websiteFrom } from "@/lib/founder/product";

import { PIPELINES } from "./pick";

/** The line about the person from what they typed on the home page. Only Find customers asks
 * about their own work there; the other goals ask who or what they look for, so that text never
 * becomes "what you do". A bare web address is their product's website: it belongs on the
 * product screen. */
export function aboutFromLanding(typed: string, picked: JourneyId | null = null): string {
  if (picked && picked !== "founder") return "";
  const text = typed.trim();
  return websiteFrom(text) ? "" : text;
}

/** The Meet people answers with "who" filled from what was typed on the home page under Meet
 * people, unless they already said who. */
export function meetStart(
  intent: Record<string, unknown>,
  typed: string,
  picked: JourneyId | null,
): Record<string, unknown> {
  const who = typed.trim();
  const said = typeof intent.who === "string" && intent.who.trim();
  if (picked !== "meet_people" || !who || said) return intent;
  return { ...intent, who };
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
