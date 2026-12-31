"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import type { FounderContact } from "@/lib/api-client/client";
import { useProductChoice } from "@/lib/data/founder";
import { CONTACTS_KEY } from "@/lib/data/founder-outreach";
import { addReminders } from "@/lib/data/founder-reminders";
import { leaveCompanyOut } from "@/lib/data/not-a-fit";
import { invalidate } from "@/lib/data/use-live";
import { MOST_COMPARED } from "@/lib/founder/companies";
import { companyKey } from "@/lib/founder/customers";
import { nextFriday } from "@/lib/founder/reminders";

/** What to do with the picked ones: read their emails, compare them,
 * be reminded on Friday, or leave them out after a check. */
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
  // What the last "Remind me" was for, so the button says it is done.
  const [reminded, setReminded] = useState<{ ids: string; ok: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const { current } = useProductChoice(goalId ?? "");
  const count = picked.length;
  if (count === 0) return null;
  const ids = picked.map((c) => c.person_id).join(",");
  // Side by side reads the companies of the product on screen.
  const comparable = picked.filter((c) => c.product_id === current?.id).slice(0, MOST_COMPARED);
  const compare = comparable
    .map((c) => `company=${encodeURIComponent(companyKey(c.customer))}`)
    .join("&");

  async function remind() {
    if (!goalId) return;
    setSaving(true);
    const due = nextFriday().toISOString();
    try {
      await addReminders(
        goalId,
        picked.map((c) => ({
          person_id: c.person_id,
          note: `Look at ${c.customer.name} again`,
          due_at: due,
        })),
      );
      setReminded({ ids, ok: true });
    } catch {
      setReminded({ ids, ok: false });
    } finally {
      setSaving(false);
    }
  }
  const outcome = reminded?.ids === ids ? reminded : null;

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
    <div className="sticky bottom-3 z-10 max-md:bottom-over-tabbar flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface p-2 shadow-pop">
      <span className="px-2 text-sm font-sans-semibold text-accent-hover">{count} picked</span>
      <Button size="sm" href={`/messages?people=${ids}`}>
        {count === 1 ? "Read the email" : `Read the ${count} emails`}
      </Button>
      <Button size="sm" variant="quiet" className="border-solid" onClick={() => setAsking(true)}>
        Leave out
      </Button>
      {comparable.length > 1 ? (
        <Button
          size="sm"
          variant="quiet"
          className="border-solid"
          href={`/companies/compare?${compare}`}
        >
          Compare the {comparable.length}
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="quiet"
        className="border-solid"
        loading={saving}
        disabled={!goalId || outcome?.ok}
        onClick={() => void remind()}
      >
        {outcome?.ok ? "Reminder set for Friday" : "Remind me on Friday"}
      </Button>
      {outcome && !outcome.ok ? (
        <span role="alert" className="text-sm text-error">
          Could not set it. Try again.
        </span>
      ) : null}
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
