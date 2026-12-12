"use client";

import { useCallback, useMemo } from "react";

import { updateCompanyStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import type { PipelineStage } from "@/lib/types";
import {
  JS_KEYS,
  STAGE_SEED,
  moveStage,
  removeStage,
  type Outcome,
  type Stage,
  type StageMap,
} from "@/lib/workspace/jobseeker-state";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

import { useCompanies } from "./companies";
import { dataSource } from "./flags";
import { invalidate } from "./use-live";

const NO_STAGES: StageMap | null = null;
const EMPTY_STAGES: StageMap = {};

const API_STAGE: Record<Stage, PipelineStage> = {
  Researched: "researched",
  Contacted: "contacted",
  Responded: "responded",
  Interviewing: "interviewing",
  Closed: "closed",
};

/** Where each company stands. Live: the stage the API keeps on the company,
 * so every company is on the board and none can be removed from it. */
export function useStages() {
  const live = dataSource("companies") === "live";
  const { journey } = useGoals();
  const [stored, setStored] = useUserState<StageMap | null>(JS_KEYS.stages, NO_STAGES);
  const companies = useCompanies();

  const fromApi = useMemo<StageMap>(() => {
    if (!live || companies.status !== "ready") return EMPTY_STAGES;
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
  }, [live, companies]);

  const mockStages = stored ?? (journey === "job_seeker" ? STAGE_SEED : EMPTY_STAGES);
  const stages = live ? fromApi : mockStages;

  const move = useCallback(
    async (id: string, stage: Stage, outcome?: Outcome) => {
      if (!live) {
        setStored(moveStage(mockStages, id, stage, outcome));
        return;
      }
      await updateCompanyStage(id, API_STAGE[stage], await requireAccessToken());
      invalidate("compan");
    },
    [live, mockStages, setStored],
  );
  const remove = useCallback(
    (id: string) => {
      if (!live) setStored(removeStage(mockStages, id));
    },
    [live, mockStages, setStored],
  );
  return { stages, move, remove, canRemove: !live };
}
