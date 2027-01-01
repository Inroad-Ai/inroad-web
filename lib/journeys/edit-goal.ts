import { buyerFromGoal } from "@/lib/founder/buyer-from-goal";
import { websitesIn } from "@/lib/founder/product";
import type { Goal, JourneyKey } from "@/lib/workspace/types";

import { starterIntent, type StarterDetails } from "./goals";
import type { Recommendation } from "./recommend";
import { journeyInWords, usesWordsOf } from "./suggest";

/**
 * The path an edited sentence points to: their own pick, then what the agent reads, then the
 * words themselves. Unlike a new goal, one that exists keeps its path when nothing clearly says
 * otherwise. Null while the agent is still reading.
 */
export function editedJourney(
  goal: Goal,
  text: string,
  picked: JourneyKey | null,
  recommendation: Recommendation,
): JourneyKey | null {
  if (picked) return picked;
  if (text.trim() === goal.text) return goal.journey;
  if (recommendation.status === "thinking") return null;
  if (recommendation.status === "ready") return recommendation.journey;
  // Single words are a weak sign: "meet investors" must not turn Meet people into Find customers.
  if (recommendation.status === "unavailable" && !usesWordsOf(goal.journey, text)) {
    return journeyInWords(text) ?? goal.journey;
  }
  return goal.journey;
}

export type EditPlan =
  | { kind: "none" }
  /** Another path: a new goal takes this one's place. */
  | { kind: "replace" }
  /** Only the name changes: what it looks for does not come from the sentence. */
  | { kind: "rename" }
  /** What it looks for changes with the sentence, so a new search starts. */
  | { kind: "search"; intent: Record<string, unknown> }
  /** Find customers: a website the old sentence did not name. */
  | { kind: "products" }
  /** Find customers: another buyer or place for the product they have. */
  | { kind: "buyers" };

const same = (left: unknown, right: unknown) =>
  JSON.stringify(left ?? null).toLowerCase() === JSON.stringify(right ?? null).toLowerCase();

const host = (site: string) => new URL(site).hostname.replace(/^www\./, "");

/** The websites in the new sentence that the old one did not name. */
export function newSites(before: string, after: string): string[] {
  const known = new Set(websitesIn(before).map(host));
  return websitesIn(after).filter((site) => !known.has(host(site)));
}

function founderPlan(before: string, after: string): EditPlan {
  if (newSites(before, after).length > 0) return { kind: "products" };
  const was = buyerFromGoal(before);
  const now = buyerFromGoal(after);
  const otherBuyer = now.buyer !== "" && !same(now.buyer, was.buyer);
  const otherPlace = now.where !== null && !same(now.where, was.where);
  return otherBuyer || otherPlace ? { kind: "buyers" } : { kind: "rename" };
}

/** What saving an edited goal has to do. */
export function planEdit(
  goal: Goal,
  text: string,
  journey: JourneyKey,
  details: StarterDetails = {},
): EditPlan {
  const words = text.trim();
  if (journey !== goal.journey) return { kind: "replace" };
  if (words === goal.text) return { kind: "none" };
  if (journey === "founder") return founderPlan(goal.text, words);
  // A job search runs on the roles and places of the profile, never on this sentence.
  if (journey === "job_seeker") return { kind: "rename" };
  const wanted = starterIntent(journey, words, details);
  const changed = Object.entries(wanted).some(([key, value]) => !same(goal.intent?.[key], value));
  return changed ? { kind: "search", intent: wanted } : { kind: "rename" };
}
