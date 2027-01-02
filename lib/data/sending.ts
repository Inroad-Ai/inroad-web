"use client";

import { cancelScheduledSend, fetchMailbox, fetchScheduledSends } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { invalidate, useLive } from "./use-live";

/** The Gmail account that sends, and whether sending is wired up at all. */
export interface MailboxState {
  loading: boolean;
  /** True once the answer is in. A failed read stays unknown, which is not "no address". */
  known: boolean;
  /** True once we have read the mailbox and found an address. False with no address. */
  connected: boolean;
  email: string | null;
}

export function useMailbox(): MailboxState {
  const mailbox = useLive((token, signal) => fetchMailbox(token, signal), "mailbox", true, {
    shared: true,
  });
  const email = mailbox.status === "ready" ? (mailbox.data.email ?? null) : null;
  const known = mailbox.status === "ready";
  return { loading: mailbox.status === "loading", known, connected: Boolean(email), email };
}

/** "from sam@acme.com", or "from your Gmail" until the account is known. */
export function useFromAccount(): string {
  const { email } = useMailbox();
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
