/** The founder's history, numbers and website checks. */

import { apiClient, authHeaders, unwrap } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";

type Schemas = components["schemas"];

export type HistoryEvent = Schemas["HistoryEvent"];
export type FounderReport = Schemas["FounderReport"];
export type SiteCheck = Schemas["SiteCheck"];
export type SiteLookup = Schemas["SiteLookup"];

const UNREACHABLE = "Could not reach IntroLee. Check your connection and try again.";

export async function fetchFounderHistory(goalId: string, token: string, signal?: AbortSignal) {
  const result = await apiClient.GET("/api/goals/{goal_id}/founder/history", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(token),
    signal,
  });
  return unwrap(result, UNREACHABLE).events;
}

export async function fetchFounderReport(goalId: string, token: string, signal?: AbortSignal) {
  const result = await apiClient.GET("/api/goals/{goal_id}/founder/report", {
    params: { path: { goal_id: goalId } },
    headers: authHeaders(token),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function fetchSiteCheck(
  goalId: string,
  productId: string,
  token: string,
  signal?: AbortSignal,
) {
  const result = await apiClient.GET(
    "/api/goals/{goal_id}/founder/products/{product_id}/site-check",
    {
      params: { path: { goal_id: goalId, product_id: productId } },
      headers: authHeaders(token),
      signal,
    },
  );
  return unwrap(result, UNREACHABLE);
}
