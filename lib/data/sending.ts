"use client";

import { cancelScheduledSend, fetchMailbox, fetchScheduledSends } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate, useLive } from "./use-live";

/** "from sam@acme.com", or "from your Gmail" until the account is known. */
export function useFromAccount(): string {
  const mailbox = useLive((token, signal) => fetchMailbox(token, signal), "mailbox");
  const email = mailbox.status === "ready" ? mailbox.data.email : null;
  return email ? `from ${email}` : "from your Gmail";
}

export function useScheduledSends() {
  return useLive((token, signal) => fetchScheduledSends(token, signal), "scheduled-sends");
}

export function reloadSendLists() {
  invalidate("scheduled-sends");
  invalidate("threads");
  invalidate("review");
}

export async function cancelSend(draftId: string): Promise<void> {
  try {
    await cancelScheduledSend(draftId, await requireAccessToken());
  } finally {
    // On a refusal it has already left, so the list is read again either way.
    reloadSendLists();
  }
}
