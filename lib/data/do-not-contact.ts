"use client";

import { addDoNotContact, fetchDoNotContact, removeDoNotContact } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import type { NeverEntry } from "@/lib/do-not-contact";

import { invalidate, useLive } from "./use-live";

const KEY = "do-not-contact";

/** The addresses and domains the API refuses to send to. */
export function useDoNotContact() {
  return useLive((token, signal) => fetchDoNotContact(token, signal), KEY);
}

export async function addNeverContact(entry: NeverEntry): Promise<void> {
  await addDoNotContact(entry, await requireAccessToken());
  invalidate(KEY);
}

export async function removeNeverContact(id: string): Promise<void> {
  await removeDoNotContact(id, await requireAccessToken());
  invalidate(KEY);
}
