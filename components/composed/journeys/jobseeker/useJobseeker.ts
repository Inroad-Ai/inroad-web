"use client";

import { useCallback } from "react";

import { useGoals } from "@/lib/workspace/goals";
import {
  JS_KEYS,
  SAVED_SEED,
  STAGE_SEED,
  moveStage,
  removeStage,
  toggle,
  type NewRole,
  type Outcome,
  type Stage,
  type StageMap,
} from "@/lib/workspace/jobseeker-state";
import { useUserState } from "@/lib/workspace/store";

const NO_STAGES: StageMap | null = null;
const NO_SAVED: string[] | null = null;
const NO_IDS: string[] = [];
const NO_ROLES: NewRole[] = [];
const EMPTY_STAGES: StageMap = {};
const EMPTY_SAVED: string[] = [];

/** Stages for the signed-in user. A job seeker starts with a few researched companies. */
export function useStages() {
  const { journey } = useGoals();
  const [stored, setStored] = useUserState<StageMap | null>(JS_KEYS.stages, NO_STAGES);
  const stages = stored ?? (journey === "job_seeker" ? STAGE_SEED : EMPTY_STAGES);

  const move = useCallback(
    (id: string, stage: Stage, outcome?: Outcome) =>
      setStored(moveStage(stages, id, stage, outcome)),
    [stages, setStored],
  );
  const remove = useCallback(
    (id: string) => setStored(removeStage(stages, id)),
    [stages, setStored],
  );
  return { stages, move, remove };
}

export function useSaved() {
  const { journey } = useGoals();
  const [stored, setStored] = useUserState<string[] | null>(JS_KEYS.saved, NO_SAVED);
  const saved = stored ?? (journey === "job_seeker" ? SAVED_SEED : EMPTY_SAVED);
  const flip = useCallback((id: string) => setStored(toggle(saved, id)), [saved, setStored]);
  /** Saves or unsaves several companies in one step, for the bulk bar. */
  const setMany = useCallback(
    (ids: string[], on: boolean) =>
      setStored(
        on ? Array.from(new Set([...saved, ...ids])) : saved.filter((id) => !ids.includes(id)),
      ),
    [saved, setStored],
  );
  return { saved, isSaved: (id: string) => saved.includes(id), toggle: flip, setMany };
}

export function useSkipped() {
  const [skipped, setSkipped] = useUserState<string[]>(JS_KEYS.skipped, NO_IDS);
  return {
    skipped,
    skip: (id: string) => setSkipped(skipped.includes(id) ? skipped : [...skipped, id]),
    restore: (id: string) => setSkipped(skipped.filter((x) => x !== id)),
  };
}

export function useNewRoles() {
  const [roles] = useUserState<NewRole[]>(JS_KEYS.newRoles, NO_ROLES);
  return roles;
}
