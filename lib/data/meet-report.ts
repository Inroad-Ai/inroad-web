"use client";

import { fetchMeetReport } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";

import { useLive } from "./use-live";

export type MeetReport = components["schemas"]["MeetReport"];
export type MeetReportTotals = components["schemas"]["ReportTotals"];
export type MeetReportWeek = components["schemas"]["ReportWeek"];
export type MeetReportReason = components["schemas"]["ReportReason"];
export type MeetReportResponseTime = components["schemas"]["ReportResponseTime"];
export type MeetReportLeftOut = components["schemas"]["ReportLeftOut"];
export type MeetReportAction = components["schemas"]["ReportAction"];

/** Live report for the given meet people goal. Mounts as `loading` until a
 * goal id is known; a refetch never clears what is on screen. */
export function useMeetReport(goalId: string | undefined) {
  return useLive(
    async (token, signal) => fetchMeetReport(goalId as string, token, signal),
    `meet-report-${goalId ?? "none"}`,
    Boolean(goalId),
    { shared: true, kept: true },
  );
}

/** Band for a response time row, used by the UI to colour the bar. */
export function responseBand(days: number): "quick" | "normal" | "slow" {
  if (days <= 1) return "quick";
  if (days <= 4) return "normal";
  return "slow";
}

/** Share of a bar from 0 to 1, with a safe floor so a tiny value stays visible. */
export function barShare(value: number, max: number): number {
  if (max <= 0 || value <= 0) return 0;
  return Math.min(1, Math.max(0.05, value / max));
}
