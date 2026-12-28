"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { ApiError, type FounderContact } from "@/lib/api-client/client";
import { sendFounderReply } from "@/lib/api-client/founder-replies";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useFromAccount } from "@/lib/data/sending";
import { CONTACTS_KEY } from "@/lib/data/founder-outreach";
import { REPLY_LATER_KEY } from "@/lib/data/founder-reply-later";
import { invalidate } from "@/lib/data/use-live";

import { CONNECTIONS_HREF } from "./live/ReachTo";

const TRUSTED = ["verified", "published"];

/** "Send my answer": asks once more, then sends from the founder's Gmail. Nothing goes
 * without the second click. */
export function FounderReplySend({
  goalId,
  contact,
  text,
}: {
  goalId: string;
  contact: FounderContact;
  text: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ text: string; to: string } | null>(null);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const from = useFromAccount();
  const trusted = TRUSTED.includes(contact.email_status ?? "");

  if (!contact.email) {
    return <p className="w-full text-sm text-ink-muted">Add their email address to send here.</p>;
  }
  if (sent?.text === text) {
    return (
      <p role="status" className="w-full text-sm text-success">
        Sent to {sent.to}.
      </p>
    );
  }

  async function send() {
    setBusy(true);
    setError(null);
    try {
      const out = await sendFounderReply(
        goalId,
        contact.person_id,
        { text, allow_risky: !trusted },
        await requireAccessToken(),
      );
      setSent({ text, to: out.to });
      setConfirming(false);
      invalidate(CONTACTS_KEY);
      // Sending now takes the place of one set for later.
      invalidate(REPLY_LATER_KEY);
    } catch (caught) {
      setError({
        code: caught instanceof ApiError ? (caught.code ?? "") : "",
        message: caught instanceof Error ? caught.message : "Something went wrong. Try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {confirming ? (
        <div role="group" aria-label="Check before sending" className="w-full space-y-3">
          <p className="text-sm text-ink">
            Send this to <b className="break-all">{contact.email}</b> {from}? It cannot be taken
            back.
          </p>
          {trusted ? null : (
            <p className="text-sm text-ink-muted">
              Nobody confirmed this address, so it may bounce. Send it if you trust it.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              className="max-sm:h-11"
              loading={busy}
              disabled={!text.trim()}
              onClick={() => void send()}
            >
              Yes, send it
            </Button>
            <Button
              type="button"
              variant="quiet"
              className="max-sm:h-11"
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              Not yet
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          className="max-sm:h-11"
          disabled={!text.trim()}
          onClick={() => setConfirming(true)}
        >
          Send my answer
        </Button>
      )}
      {error ? (
        <Notice boxed className="w-full">
          {error.message}{" "}
          {error.code === "gmail_not_connected" ? (
            <TextLink href={CONNECTIONS_HREF}>Connect Gmail</TextLink>
          ) : null}
        </Notice>
      ) : null}
    </>
  );
}
