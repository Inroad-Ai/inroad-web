"use client";

import { fetchOverviewStats } from "@/lib/api-client/client";
import type { OverviewStats } from "@/lib/types/pipeline";

import type { Reloadable } from "./types";
import { useLive } from "./use-live";

/** How many companies are saved and at which stage. The menu and the page read the same one. */
export function useOverviewStats(enabled = true): Reloadable<OverviewStats> {
  return useLive(
    (token, signal) => fetchOverviewStats(token, signal),
    "companies-overview",
    enabled,
    { shared: true },
  );
}
