/** What a founder can do to a search beyond starting it: stop it, start one from a company
 * they would love to have, choose how often it runs, and hear about new companies. */

import { apiClient, authHeaders, unwrap } from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";

type Schemas = components["schemas"];

export type SearchSettings = Schemas["SearchSettingsOut"];
export type SearchSettingsChange = Schemas["SearchSettingsIn"];
export type SearchAlert = Schemas["FounderAlertOut"];
export type Frequency = SearchSettings["frequency"];

const UNREACHABLE = "Could not reach the customer search.";

const product = (goalId: string, productId: string) => ({
  goal_id: goalId,
  product_id: productId,
});

export async function stopSearch(
  goalId: string,
  productId: string,
  runId: string,
  token: string,
): Promise<void> {
  unwrap(
    await apiClient.POST(
      "/api/goals/{goal_id}/founder/products/{product_id}/customers/{run_id}/stop",
      {
        params: { path: { ...product(goalId, productId), run_id: runId } },
        headers: authHeaders(token),
      },
    ),
    UNREACHABLE,
  );
}

export async function searchLike(
  goalId: string,
  productId: string,
  company: string,
  token: string,
): Promise<void> {
  unwrap(
    await apiClient.POST("/api/goals/{goal_id}/founder/products/{product_id}/customers/like", {
      params: { path: product(goalId, productId) },
      body: { company },
      headers: authHeaders(token),
    }),
    UNREACHABLE,
  );
}

export async function fetchSearchSettings(
  goalId: string,
  productId: string,
  token: string,
  signal?: AbortSignal,
): Promise<SearchSettings> {
  return unwrap(
    await apiClient.GET("/api/goals/{goal_id}/founder/products/{product_id}/search-settings", {
      params: { path: product(goalId, productId) },
      headers: authHeaders(token),
      signal,
    }),
    UNREACHABLE,
  );
}

export async function saveSearchSettings(
  goalId: string,
  productId: string,
  change: SearchSettingsChange,
  token: string,
): Promise<SearchSettings> {
  return unwrap(
    await apiClient.PUT("/api/goals/{goal_id}/founder/products/{product_id}/search-settings", {
      params: { path: product(goalId, productId) },
      body: change,
      headers: authHeaders(token),
    }),
    UNREACHABLE,
  );
}

export async function fetchSearchAlerts(
  goalId: string,
  token: string,
  signal?: AbortSignal,
): Promise<SearchAlert[]> {
  const list = unwrap(
    await apiClient.GET("/api/goals/{goal_id}/founder/search-alerts", {
      params: { path: { goal_id: goalId } },
      headers: authHeaders(token),
      signal,
    }),
    UNREACHABLE,
  );
  return list.items;
}
