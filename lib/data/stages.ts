"use client";

import { useCallback, useMemo, useState } from "react";

import { updateCompanyStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import type { PipelineStage } from "@/lib/types";
import type { Outcome, Stage, StageMap } from "@/lib/workspace/jobseeker-state";

import { useCompanies } from "./companies";
import { invalidate } from "./use-live";

const EMPTY_STAGES: StageMap = {};

const API_STAGE: Record<Stage, PipelineStage> = {
  Researched: "researched",
  Contacted: "contacted",
  Responded: "responded",
  Interviewing: "interviewing",
  Closed: "closed",
};

/** Where each company stands: the stage the API keeps on the company, so every
 * company is on the board and none can be removed from it. */
export function useStages() {
  const companies = useCompanies();

  const stages = useMemo<StageMap>(() => {
    if (companies.status !== "ready") return EMPTY_STAGES;
    return Object.fromEntries(
      companies.data.flatMap((c) =>
        c.pipeline
          ? [
              [
                c.id,
                {
                  stage: c.pipeline.stage as Stage,
                  since: c.pipeline.since,
                  ...(c.pipeline.outcome ? { outcome: c.pipeline.outcome as Outcome } : {}),
                },
              ],
            ]
          : [],
      ),
    );
  }, [companies]);

  const [moveError, setMoveError] = useState<string | null>(null);
  const move = useCallback(async (id: string, stage: Stage, outcome?: Outcome) => {
    setMoveError(null);
    // "rejected" is the one closed state the API keeps an outcome for.
    const target =
      stage === "Closed" && outcome === "Not moving forward" ? "rejected" : API_STAGE[stage];
    try {
      await updateCompanyStage(id, target, await requireAccessToken());
      invalidate("compan");
    } catch {
      setMoveError("Could not move that company. Try again.");
    }
  }, []);
  return { stages, move, moveError };
}
