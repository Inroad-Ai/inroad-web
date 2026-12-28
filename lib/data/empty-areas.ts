"use client";

import { fetchOverviewStats } from "@/lib/api-client/client";
import type { OverviewStats } from "@/lib/types/pipeline";
import type { JourneyKey } from "@/lib/workspace/types";

import { useLive } from "./use-live";

const NONE: string[] = [];

/** The job search pages with nothing to show yet. While the counts load they
 * count as empty, so a page appears once and never disappears. */
export function emptyJobAreas(stats: OverviewStats | null): string[] {
  const saved = stats?.total_companies ?? 0;
  const applied = saved - (stats?.by_stage.researched ?? 0);
  return [...(applied > 0 ? [] : ["/applications", "/reports"]), ...(saved > 0 ? [] : ["/skills"])];
}

/** Menu entries to leave out. The page being read is always kept. */
export function useEmptyAreas(journey: JourneyKey | null | undefined, path: string): string[] {
  const jobs = journey === "job_seeker";
  const stats = useLive(fetchOverviewStats, "companies-overview-nav", jobs);
  if (!jobs) return NONE;
  // Counts that could not be read hide nothing.
  if (stats.status === "error") return NONE;
  return emptyJobAreas(stats.status === "ready" ? stats.data : null).filter(
    (href) => !path.startsWith(href),
  );
}
