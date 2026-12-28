"use client";

import {
  fetchFounderChecks,
  saveFounderChecks,
  type FounderCheck,
  type FounderChecks,
} from "@/lib/api-client/founder-fit";
import { requireAccessToken } from "@/lib/auth-native/browser";

import type { ProductRef } from "./founder";
import type { Reloadable } from "./types";
import { invalidate, useLive } from "./use-live";

const key = (productId: string) => `founder-checks:${productId}`;

export function useFounderChecks(target: ProductRef): Reloadable<FounderChecks> {
  return useLive(
    (token, signal) => fetchFounderChecks(target.goalId, target.productId, token, signal),
    key(target.productId),
  );
}

/** Saves the checks. The companies are rated again on their next read. */
export async function saveChecks(target: ProductRef, checks: FounderCheck[]): Promise<void> {
  await saveFounderChecks(target.goalId, target.productId, checks, await requireAccessToken());
  invalidate(key(target.productId));
}
