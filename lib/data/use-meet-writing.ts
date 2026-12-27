"use client";

import {
  fetchWriting,
  previewWriting,
  saveWritingTone,
  type WritingPreview,
  type WritingTone,
} from "@/lib/api-client/meet-choosing-pending";
import { ApiError } from "@/lib/api-client/client";
import { fetchWritingRules, saveWritingRules } from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate, useLive } from "./use-live";
import { cleanRules } from "./writing-rules";

export const useWritingRules = () =>
  useLive((token, signal) => fetchWritingRules(token, signal), "writing-rules");

/** The tone and what her edits taught. Data is null while the API has neither. */
export const useWriting = (goalId: string) =>
  useLive((token, signal) => fetchWriting(goalId, token, signal), `writing:${goalId}`);

export async function saveRules(rules: string[]): Promise<void> {
  await saveWritingRules(cleanRules(rules), await requireAccessToken());
  invalidate("writing-rules");
}

export async function saveTone(goalId: string, tone: WritingTone): Promise<void> {
  await saveWritingTone(tone, await requireAccessToken());
  invalidate(`writing:${goalId}`);
}

/** Writes one message with these rules. Nothing is saved. */
export async function writePreview(
  goalId: string,
  rules: string[],
  tone: WritingTone,
  personId?: string,
): Promise<WritingPreview> {
  try {
    const preview = await previewWriting(
      goalId,
      { writing_rules: rules, writing_tone: tone, ...(personId ? { person_id: personId } : {}) },
      await requireAccessToken(),
    );
    if (!preview) throw new Error("We cannot show this yet.");
    return preview;
  } catch (caught) {
    if (caught instanceof ApiError && caught.code === "nobody_to_write_to") {
      throw new Error("There is nobody to write to yet. A person needs an email first.");
    }
    throw caught;
  }
}
