"use client";

import { useCallback } from "react";

import { JS_KEYS, toggle, type NewRole } from "@/lib/workspace/jobseeker-state";
import { useUserState } from "@/lib/workspace/store";

const NO_IDS: string[] = [];
const NO_ROLES: NewRole[] = [];
const NO_SAVED: string[] = [];

export { useStages } from "@/lib/data/stages";

export function useSaved() {
  const [saved, setStored] = useUserState<string[]>(JS_KEYS.saved, NO_SAVED);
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
