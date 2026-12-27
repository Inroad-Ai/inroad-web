"use client";

import {
  ApiError,
  enrichPerson,
  fetchFounderContacts,
  saveFounderContactEmail,
  startFounderContact,
  type FounderContact,
  type FounderCustomer,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { contactRequest } from "@/lib/founder/outreach";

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
  customer: Pick<FounderCustomer, "rank" | "name" | "url" | "kind">,
): Promise<FounderContact> {
  const contact = await startFounderContact(
    goalId,
    productId,
    contactRequest(runId, customer),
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

/** What looking an address up came to. "no_finder" means no Hunter, Apollo or Prospeo is
 * connected, so the founder is sent to Settings. */
export type LookupResult =
  | { kind: "found" }
  | { kind: "none" }
  | { kind: "no_finder" }
  | { kind: "failed"; message: string };

/** Looks the buyer up with the founder's own connected email finders, in order. Nothing is
 * guessed: when they have nothing, it says so. */
export async function findContactEmail(personId: string): Promise<LookupResult> {
  try {
    const row = await enrichPerson(personId, await requireAccessToken());
    invalidate(CONTACTS_KEY);
    invalidate("people");
    return row.email ? { kind: "found" } : { kind: "none" };
  } catch (caught) {
    if (caught instanceof ApiError && caught.code === "no_enrichment_provider_connected") {
      return { kind: "no_finder" };
    }
    if (caught instanceof ApiError && caught.code === "enrichment_cap_reached") {
      return {
        kind: "failed",
        message: "You used this month's lookups. Type the address instead.",
      };
    }
    return { kind: "failed", message: "The lookup did not finish. Try again in a minute." };
  }
}
