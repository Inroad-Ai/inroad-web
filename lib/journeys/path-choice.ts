import type { JourneyId } from "@/lib/api-client/pending-paths";
import type { IntakeEnding } from "@/lib/onboarding/intake";
import { recommendationOf } from "@/lib/onboarding/intake";

import type { Recommendation } from "./recommend";

type Details = { who?: string; where?: string; industry?: string };

/** What the path screen shows. `unclear` and `options` never name a default path. */
export type PathChoice =
  | {
      kind: "recommended";
      journey: JourneyId;
      reason: string;
      label: string;
      details?: Details;
      assumed: boolean;
    }
  | { kind: "options"; options: { journey: JourneyId; label: string; reason: string }[] }
  | { kind: "unclear"; reason: string }
  | { kind: "keyword"; journey: JourneyId };

/**
 * A path picked on the home page wins: the person chose it themselves, and the screen
 * still lists the other paths. Otherwise the conversation's ending wins when there is one. Without it, the recommender decides.
 * A sentence it calls unclear gets no path at all: guessing one is how a vague answer used
 * to end on Job seeker. The keyword reading is only for when the recommender is down.
 */
export function decidePath(input: {
  intake: IntakeEnding | null;
  recommendation: Recommendation;
  keyword: JourneyId;
  available: (id: string) => boolean;
  preferred?: JourneyId | null;
}): PathChoice | null {
  const { intake, recommendation, keyword, available, preferred } = input;
  if (preferred && available(preferred)) {
    return {
      kind: "recommended",
      journey: preferred,
      reason: "You chose this on the home page.",
      label: "",
      assumed: false,
    };
  }
  if (intake) {
    const read = recommendationOf(intake);
    if (read && available(read.journey)) {
      return {
        kind: "recommended",
        journey: read.journey,
        reason: read.reason,
        label: read.label ?? "",
        details: read.details,
        assumed: intake.outcome === "assumed",
      };
    }
    const options = intake.options
      .filter((option) => available(option.journey))
      .map((option) => ({ ...option, journey: option.journey as JourneyId }));
    return { kind: "options", options };
  }
  if (recommendation.status === "thinking") return null;
  if (recommendation.status === "unclear") {
    return { kind: "unclear", reason: recommendation.reason };
  }
  if (recommendation.status === "ready" && available(recommendation.journey)) {
    return {
      kind: "recommended",
      journey: recommendation.journey,
      reason: recommendation.reason,
      label: recommendation.label ?? "",
      details: recommendation.details,
      assumed: false,
    };
  }
  return { kind: "keyword", journey: available(keyword) ? keyword : "job_seeker" };
}
