"use client";

import { useCallback, useEffect, useState } from "react";

import {
  latestFounderBrief,
  readFounderBrief,
  startFounderBrief,
  type FounderBrief,
  type JobStep,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useGoals } from "@/lib/workspace/goals";

const POLL_MS = 1_500;

export type BriefState =
  | { phase: "loading" }
  | { phase: "none" }
  | { phase: "running"; steps: JobStep[] }
  | { phase: "failed" }
  | { phase: "done"; brief: FounderBrief };

/** The selected founder goal's market brief: the latest one, or a new one on request.
 * Waits for goals to load, so requests carry the goal on screen. */
export function useFounderBrief() {
  const { active, goalsLoaded } = useGoals();
  const goalId = goalsLoaded ? (active?.id ?? null) : null;
  const [state, setState] = useState<BriefState>({ phase: "loading" });

  useEffect(() => {
    if (!goalId) return;
    let stop = false;
    void (async () => {
      try {
        const found = await latestFounderBrief(await requireAccessToken());
        if (stop) return;
        setState(found?.result ? { phase: "done", brief: found.result } : { phase: "none" });
      } catch {
        if (!stop) setState({ phase: "failed" });
      }
    })();
    return () => {
      stop = true;
    };
  }, [goalId]);

  const build = useCallback(async () => {
    setState({ phase: "running", steps: [] });
    try {
      let job = await startFounderBrief(await requireAccessToken());
      while (job.status === "running" && job.job_id) {
        await new Promise((r) => setTimeout(r, POLL_MS));
        job = await readFounderBrief(job.job_id, await requireAccessToken());
        setState({ phase: "running", steps: job.steps ?? [] });
      }
      setState(job.result ? { phase: "done", brief: job.result } : { phase: "failed" });
    } catch {
      setState({ phase: "failed" });
    }
  }, []);

  return { state, build };
}
