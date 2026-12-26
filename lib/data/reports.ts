"use client";

import { fetchOverviewInsights, fetchOverviewStats } from "@/lib/api-client/client";

import { useHasJobGoal } from "./goals";
import { useLive } from "./use-live";

const CONTACTED_WINDOW_DAYS = 30;

export function useJobReport() {
  const job = useHasJobGoal();
  return useLive(
    async (token, signal) => {
      const [stats, insights] = await Promise.all([
        fetchOverviewStats(token, signal, CONTACTED_WINDOW_DAYS),
        fetchOverviewInsights(token, signal),
      ]);
      return { stats, insights };
    },
    "compan-report",
    job === true,
  );
}
