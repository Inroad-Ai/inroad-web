"use client";

import { fetchFounderHistory, fetchFounderReport, fetchSiteCheck } from "@/lib/founder/reports-api";

import type { ProductRef } from "./founder";
import { useLive } from "./use-live";

export function useFounderHistory(goalId: string) {
  return useLive(
    (token, signal) => fetchFounderHistory(goalId, token, signal),
    `founder-history:${goalId}`,
  );
}

export function useFounderReport(goalId: string) {
  return useLive(
    (token, signal) => fetchFounderReport(goalId, token, signal),
    `founder-report:${goalId}`,
  );
}

export function useSiteCheck({ goalId, productId }: ProductRef) {
  return useLive(
    (token, signal) => fetchSiteCheck(goalId, productId, token, signal),
    `founder-site-check:${goalId}:${productId}`,
  );
}
