/** "Found for you": what is public about the person, offered for them to add.
 * Same transport and errors as client.ts. */

import { capture } from "@/lib/analytics";

import { apiClient, authHeaders, unwrap } from "./client";
import type { components } from "./schema";

export type ProfileFound = components["schemas"]["ProfileFoundOut"];
export type FoundSuggestion = components["schemas"]["FoundSuggestion"];
export type FoundDecision = components["schemas"]["FoundDecisionOut"];

const UNREACHABLE = "Could not reach your profile.";

export async function fetchProfileFound(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ProfileFound> {
  const result = await apiClient.GET("/api/profile/found", {
    headers: authHeaders(accessToken),
    signal,
  });
  return unwrap(result, UNREACHABLE);
}

export async function refreshProfileFound(accessToken: string): Promise<ProfileFound> {
  const result = await apiClient.POST("/api/profile/found/refresh", {
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function addFoundLink(url: string, accessToken: string): Promise<ProfileFound> {
  const result = await apiClient.POST("/api/profile/found/link", {
    body: { url },
    headers: authHeaders(accessToken),
  });
  return unwrap(result, UNREACHABLE);
}

export async function decideProfileFound(
  decision: { accept?: string[]; dismiss?: string[] },
  accessToken: string,
): Promise<FoundDecision> {
  const result = await apiClient.POST("/api/profile/found/decide", {
    body: { accept: decision.accept ?? [], dismiss: decision.dismiss ?? [] },
    headers: authHeaders(accessToken),
  });
  const decided = unwrap(result, UNREACHABLE);
  if (decision.accept?.length) capture("profile_updated", accessToken, {});
  return decided;
}
