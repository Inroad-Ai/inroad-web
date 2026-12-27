"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import type { FounderContact } from "@/lib/api-client/client";
import { CONTACTS_KEY } from "@/lib/data/founder-outreach";
import { leaveCompanyOut } from "@/lib/data/not-a-fit";
import { invalidate } from "@/lib/data/use-live";

import { SoonTag } from "../SoonTag";

/** What to do with the picked ones: read their emails, or leave them out after a check. */
export function PickBar({
  goalId,
  picked,
  onClear,
}: {
  goalId: string | null;
  picked: FounderContact[];
  onClear: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const count = picked.length;
  if (count === 0) return null;
  const ids = picked.map((c) => c.person_id).join(",");

  async function leaveOut() {
    if (!goalId) return;
    setBusy(true);
    setFailed(false);
    try {
      for (const contact of picked) {
        await leaveCompanyOut(
          { goalId, productId: contact.product_id },
          { name: contact.customer.name, reason: "other", leave_out_kind: false },
        );
      }
      setAsking(false);
      onClear();
    } catch {
      setFailed(true);
    } finally {
      invalidate(CONTACTS_KEY);
      setBusy(false);
    }
  }

  return (
    <div className="sticky bottom-3 flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface p-2 shadow-pop">
      <span className="px-2 text-sm font-sans-semibold text-accent-hover">{count} picked</span>
      <Button size="sm" href={`/messages?people=${ids}`}>
        {count === 1 ? "Read the email" : `Read the ${count} emails`}
      </Button>
      <Button size="sm" variant="quiet" className="border-solid" onClick={() => setAsking(true)}>
        Leave out
      </Button>
      <span className="flex items-center gap-1.5 text-sm text-ink-muted">
        Compare and remind me <SoonTag />
      </span>
      <Button size="sm" variant="ghost" onClick={onClear}>
        Clear
      </Button>
      <Modal open={asking} onClose={() => setAsking(false)} title={`Leave out ${count}?`}>
        <p className="text-sm text-ink">
          They leave your company list, later searches skip them, and nothing waiting to go to them
          is sent.
        </p>
        {failed ? <Notice tone="error">Could not save all of them. Try again.</Notice> : null}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="quiet" className="border-solid" onClick={() => setAsking(false)}>
            Cancel
          </Button>
          <Button loading={busy} disabled={!goalId} onClick={() => void leaveOut()}>
            Leave out
          </Button>
        </div>
      </Modal>
    </div>
  );
}
