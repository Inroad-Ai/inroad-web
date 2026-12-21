"use client";

import {
  fetchFounderContacts,
  saveFounderContactEmail,
  startFounderContact,
  type FounderContact,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import type { DataState } from "./types";
import { invalidate, useLive } from "./use-live";

export const CONTACTS_KEY = "founder-contacts";

/** Every customer of the goal the founder started to write to, newest first. */
export function useFounderContacts(
  goalId: string | null,
): DataState<FounderContact[]> & { reload: () => void } {
  return useLive(
    (token, signal) => fetchFounderContacts(goalId ?? "", token, signal),
    `${CONTACTS_KEY}:${goalId ?? ""}`,
    Boolean(goalId),
  );
}

/** Saves one customer as a person to write to. No message is written and nothing is sent. */
export async function startContact(
  goalId: string,
  productId: string,
  runId: string,
  rank: number,
): Promise<FounderContact> {
  const contact = await startFounderContact(
    goalId,
    productId,
    { runId, rank },
    await requireAccessToken(),
  );
  invalidate(CONTACTS_KEY);
  return contact;
}

export async function saveContactEmail(
  goalId: string,
  personId: string,
  email: string,
): Promise<FounderContact> {
  const contact = await saveFounderContactEmail(
    goalId,
    personId,
    email,
    await requireAccessToken(),
  );
  invalidate(CONTACTS_KEY);
  invalidate("people");
  return contact;
}
