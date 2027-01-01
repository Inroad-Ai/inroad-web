/** The founder's own checks ("How we choose"). Same transport and errors as client.ts. */

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type FounderCheck = components["schemas"]["FounderCheck"];
export type FounderChecks = components["schemas"]["FounderChecksOut"];

export type ChecksPreview = components["schemas"]["ChecksPreview"];

const UNREACHABLE = "Could not reach IntroLee. Check your connection and try again.";

export async function fetchFounderChecks(
  goalId: string,
  productId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<FounderChecks> {
  const result = await apiClient.GET("/api/goals/{goal_id}/founder/products/{product_id}/checks", {
    params: { path: { goal_id: goalId, product_id: productId } },
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function saveFounderChecks(
  goalId: string,
  productId: string,
  checks: FounderCheck[],
  accessToken: string,
): Promise<FounderChecks> {
  const result = await apiClient.PUT("/api/goals/{goal_id}/founder/products/{product_id}/checks", {
    params: { path: { goal_id: goalId, product_id: productId } },
    body: { checks },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

/** What these checks would change in the list. Saves nothing and searches nothing. */
export async function previewFounderChecks(
  goalId: string,
  productId: string,
  checks: FounderCheck[],
  accessToken: string,
  signal?: AbortSignal,
): Promise<ChecksPreview> {
  const result = await apiClient.POST(
    "/api/goals/{goal_id}/founder/products/{product_id}/checks/preview",
    {
      params: { path: { goal_id: goalId, product_id: productId } },
      body: { checks },
      headers: authHeaders(accessToken),
      signal,
    },
  );
  return unwrap(result, UNREACHABLE);
}
