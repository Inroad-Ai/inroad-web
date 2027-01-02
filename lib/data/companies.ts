"use client";

import type { Company } from "@/lib/workspace/types";

import { loadCompanies, loadCompany } from "./live/companies";
import type { Reloadable } from "./types";
import { useHasJobGoal } from "./goals";
import { useLive } from "./use-live";

export function useCompanies(): Reloadable<Company[]> {
  const job = useHasJobGoal();
  const live = useLive(loadCompanies, "companies", job === true, { shared: true });
  if (job === false) return { status: "ready", data: [], reload: live.reload };
  return live.status === "ready" || live.status === "error"
    ? live
    : { status: "loading", reload: live.reload };
}

/** One company with its research. Null data means no such company. */
export function useCompany(id: string): Reloadable<Company | null> {
  const job = useHasJobGoal();
  const live = useLive(
    (token, signal) => loadCompany(id, token, signal),
    `company:${id}`,
    job === true,
  );
  if (job === false) return { status: "ready", data: null, reload: live.reload };
  return live.status === "ready" || live.status === "error"
    ? live
    : { status: "loading", reload: live.reload };
}
