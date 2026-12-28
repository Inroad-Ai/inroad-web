"use client";

import { ApiError } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  deleteMeeting,
  deleteResult,
  fetchCall,
  postPrep,
  postSummary,
  putMeeting,
  putOutcome,
  putPrep,
  putResult,
  type DealResult,
  type FounderCall,
  type MeetingIn,
  type OutcomeIn,
  type PrepIn,
} from "@/lib/founder/calls-api";

import { invalidate, useLive } from "./use-live";

const KEY = "founder-call";

/** Null when the founder has not written to this company yet. */
export function useFounderCall(goalId: string, id: string) {
  return useLive<FounderCall | null>(async (token, signal) => {
    try {
      return await fetchCall(goalId, id, token, signal);
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === "founder_contact_not_found") return null;
      throw caught;
    }
  }, `${KEY}:${goalId}:${id}`);
}

/** Runs a write with the token, then reloads the pages that show it. */
async function write<T>(work: (token: string) => Promise<T>): Promise<T> {
  try {
    return await work(await requireAccessToken());
  } finally {
    // Also after a failure: part of the write may have gone through.
    invalidate(KEY);
    invalidate("founder-deals");
    invalidate("founder-contacts");
    invalidate("compan");
  }
}

export const bookCall = (goalId: string, id: string, body: MeetingIn) =>
  write((token) => putMeeting(goalId, id, body, token));
export const cancelCall = (goalId: string, id: string) =>
  write((token) => deleteMeeting(goalId, id, token));
export const prepareCall = (goalId: string, id: string) =>
  write((token) => postPrep(goalId, id, token));
export const savePrep = (goalId: string, id: string, body: PrepIn) =>
  write((token) => putPrep(goalId, id, body, token));
export const saveOutcome = (goalId: string, id: string, body: OutcomeIn) =>
  write((token) => putOutcome(goalId, id, body, token));
/** `reason` is why they said no; left out keeps what is saved. */
export const saveResult = (
  goalId: string,
  id: string,
  result: DealResult,
  agreed: string | null,
  reason?: string,
) => write((token) => putResult(goalId, id, result, agreed, token, reason));
export const undoResult = (goalId: string, id: string) =>
  write((token) => deleteResult(goalId, id, token));

/** Nothing is saved: the founder confirms it through the outcome. */
export async function summarise(goalId: string, id: string, notes: string) {
  return postSummary(goalId, id, notes, await requireAccessToken());
}
