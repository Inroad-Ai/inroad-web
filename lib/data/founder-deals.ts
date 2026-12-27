"use client";

import { updateCompanyStage, updatePersonStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { fetchCalls, type FounderCallSummary } from "@/lib/founder/calls-api";
import type { MovePlan } from "@/lib/founder/deals";

import { saveResult, undoResult } from "./founder-calls";
import { CONTACTS_KEY } from "./founder-outreach";
import { invalidate, useLive } from "./use-live";

/** The booked calls and the yes or no answers of the goal's customers. */
export function useDealCalls(goalId: string) {
  return useLive<FounderCallSummary[]>(
    (token, signal) => fetchCalls(goalId, token, signal),
    `founder-deals:calls:${goalId}`,
  );
}

export async function moveDeal(goalId: string, plan: MovePlan): Promise<void> {
  const token = await requireAccessToken();
  try {
    if (plan.undo) await undoResult(goalId, plan.undo);
    if (plan.person) await updatePersonStage(plan.person.id, plan.person.stage, token);
    if (plan.result) await saveResult(goalId, plan.result.id, plan.result.result, null);
    if (plan.company) await updateCompanyStage(plan.company.id, plan.company.stage, token);
  } finally {
    // Also after a failure: part of the move may have gone through.
    invalidate("founder-deals");
    invalidate("compan");
    invalidate("people");
    invalidate(CONTACTS_KEY);
  }
}
