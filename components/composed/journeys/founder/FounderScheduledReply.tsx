"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { cancelReply, useScheduledReply } from "@/lib/data/founder-reply-later";
import { sendTime } from "@/lib/founder/send-later";

import { useFounderZone } from "./useFounderZone";

/** The reply waiting to go to this person, or why it did not go. */
export function FounderScheduledReply({ goalId, personId }: { goalId: string; personId: string }) {
  const scheduled = useScheduledReply(goalId, personId);
  const zone = useFounderZone();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (scheduled.status === "error") return <Notice boxed>{scheduled.message}</Notice>;
  if (scheduled.status !== "ready" || !scheduled.data) return null;
  const { send_at, error: why, text, watched } = scheduled.data;

  async function cancel() {
    setBusy(true);
    setError(null);
    try {
      await cancelReply(goalId, personId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Reply set to send later"
      className="space-y-2 rounded-card border border-line-strong bg-paper px-5 py-4 text-sm"
    >
      <h3 className="font-sans-semibold text-ink">
        {send_at ? `Your answer goes ${sendTime(send_at, zone)}` : "Your answer was not sent"}
      </h3>
      {why ? <p className="text-ink">{why}</p> : null}
      <p className="whitespace-pre-line break-words text-ink-muted">{text}</p>
      {send_at ? (
        <p className="text-ink-muted">
          {watched
            ? "It is not sent if they write again or you write to them first."
            : "We cannot see new messages from them here. Cancel it if they write again."}
        </p>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant="quiet"
        className="max-sm:h-11"
        loading={busy}
        onClick={() => void cancel()}
      >
        {send_at ? "Cancel sending" : "Remove"}
      </Button>
      {error ? <Notice boxed>{error}</Notice> : null}
    </section>
  );
}
