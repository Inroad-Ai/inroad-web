"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { updatePersonStage } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { invalidate } from "@/lib/data/use-live";
import { CONTACTS_KEY } from "@/lib/data/founder-outreach";

/** After a copy we cannot see the send, so the founder says so. Nothing is marked by itself. */
export function DidYouSend({
  personId,
  contacted,
  asked,
}: {
  personId: string;
  contacted: boolean;
  /** True after the founder copied the message. */
  asked: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function mark(stage: "contacted" | "found") {
    setBusy(true);
    setError(null);
    try {
      await updatePersonStage(personId, stage, await requireAccessToken());
      invalidate(CONTACTS_KEY);
      invalidate("people");
      setDismissed(false);
    } catch {
      setError("Could not save that. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (contacted) {
    return (
      <div role="status" className="flex flex-wrap items-center gap-3 text-sm text-ink-muted">
        <span>Marked as contacted.</span>
        <Button variant="ghost" size="xs" loading={busy} onClick={() => void mark("found")}>
          Undo
        </Button>
        {error ? <span className="text-error">{error}</span> : null}
      </div>
    );
  }
  if (!asked || dismissed) return null;
  return (
    <div className="space-y-2">
      <p className="font-sans-semibold text-sm text-ink">Did you send it?</p>
      <div className="flex gap-2">
        <Button size="sm" loading={busy} onClick={() => void mark("contacted")}>
          I sent it
        </Button>
        <Button variant="quiet" size="sm" onClick={() => setDismissed(true)}>
          Not yet
        </Button>
      </div>
      {error ? (
        <Notice tone="error" boxed>
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
