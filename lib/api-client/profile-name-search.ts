/** Search by name: pages that may be about the person, each waiting for a yes.
 * Same transport and errors as client.ts. */

import { capture } from "@/lib/analytics";

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type NameSearch = components["schemas"]["NameSearchOut"];
export type NameMatch = components["schemas"]["NameMatch"];
export type NameSearchDecision = components["schemas"]["NameSearchDecisionOut"];

const UNREACHABLE = "Could not reach the name search.";

export async function fetchNameSearch(
  accessToken: string,
  signal?: AbortSignal,
): Promise<NameSearch> {
  const result = await apiClient.GET("/api/profile/name-search", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function runNameSearch(accessToken: string): Promise<NameSearch> {
  const result = await apiClient.POST("/api/profile/name-search", {
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function decideNameSearch(
  decision: { yes?: string[]; no?: string[] },
  accessToken: string,
): Promise<NameSearchDecision> {
  const result = await apiClient.POST("/api/profile/name-search/decide", {
    body: { yes: decision.yes ?? [], no: decision.no ?? [] },
    headers: authHeaders(accessToken),
  });
  const decided = unwrap(result, UNREACHABLE);
  if (decision.yes?.length) capture("profile_updated", accessToken, {});
  return decided;
}
