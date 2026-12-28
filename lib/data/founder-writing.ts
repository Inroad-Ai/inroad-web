"use client";

import {
  changeFounderSound,
  fetchFounderWriting,
  saveFounderWriting,
  writeFounderSample,
  type FounderSample,
  type FounderSoundIn,
  type FounderWriting,
  type FounderWritingChange,
} from "@/lib/api-client/founder-writing";
import { requireAccessToken } from "@/lib/auth-native/browser";

import type { DataState } from "./types";
import { invalidate, useLive } from "./use-live";

const KEY = "founder-writing";

export function useFounderWriting(
  goalId: string,
): DataState<FounderWriting> & { reload: () => void } {
  return useLive((token, signal) => fetchFounderWriting(goalId, token, signal), `${KEY}:${goalId}`);
}

export async function saveWriting(goalId: string, change: FounderWritingChange): Promise<void> {
  await saveFounderWriting(goalId, change, await requireAccessToken());
  invalidate(KEY);
}

/** A real email written with rules that are on screen. Nothing is saved. */
export async function writeSample(
  goalId: string,
  rules: string[],
  tone: FounderWriting["tone"],
): Promise<FounderSample> {
  return writeFounderSample(goalId, { rules, tone }, await requireAccessToken());
}

export async function changeSound(
  goalId: string,
  personId: string,
  body: FounderSoundIn,
): Promise<string> {
  return changeFounderSound(goalId, personId, body, await requireAccessToken());
}
