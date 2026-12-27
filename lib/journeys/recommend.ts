"use client";

import { useEffect, useState } from "react";

import { recommendJourney } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import type { JourneyKey } from "@/lib/workspace/types";

const PAUSE_MS = 800;
const MIN_LENGTH = 8;

export type Recommendation =
  | { status: "idle" }
  | { status: "thinking" }
  | {
      status: "ready";
      journey: JourneyKey;
      reason: string;
      label?: string;
      details?: { who?: string; where?: string; industry?: string };
    }
  | { status: "unclear"; reason: string }
  | { status: "unavailable" };

/** Their own pick first; then what the agent recommends; the keyword reading only when
 * the agent could not answer. While it thinks or says the sentence is unclear: none. */
export function chooseJourney(
  picked: JourneyKey | null,
  recommendation: Recommendation,
  keyword: JourneyKey,
): JourneyKey | null {
  if (picked) return picked;
  if (recommendation.status === "ready") return recommendation.journey;
  if (recommendation.status === "unavailable" || recommendation.status === "idle") return keyword;
  return null;
}

/** Asks the Journey Recommender about what someone wants and who they are, after they
 * pause typing. The server adds what onboarding found about them. */
export function useJourneyRecommendation(
  goal: string,
  about = "",
  pauseMs = PAUSE_MS,
): Recommendation {
  const wanted = goal.trim();
  const who = about.trim();
  const [state, setState] = useState<Recommendation>({ status: "idle" });

  useEffect(() => {
    if (wanted.length < MIN_LENGTH && who.length < MIN_LENGTH) {
      setState({ status: "idle" });
      return;
    }
    let stop = false;
    setState({ status: "thinking" });
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const found = await recommendJourney(
            { goal: wanted, about: who },
            await requireAccessToken(),
          );
          if (stop) return;
          setState(
            found.clear && found.journey && found.journey !== "general"
              ? {
                  status: "ready",
                  journey: found.journey,
                  reason: found.reason,
                  label: found.label,
                  details: found.details,
                }
              : {
                  status: "unclear",
                  reason:
                    found.journey === "general"
                      ? "That does not match one of the four pipelines."
                      : found.reason,
                },
          );
        } catch {
          if (!stop) setState({ status: "unavailable" });
        }
      })();
    }, pauseMs);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [wanted, who, pauseMs]);

  return state;
}
