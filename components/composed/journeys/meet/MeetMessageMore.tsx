"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { addNeverContact } from "@/lib/data/do-not-contact";
import { usePeople } from "@/lib/data/people";
import { neverEntry } from "@/lib/do-not-contact";

/** The quiet menu: never contact them, and approve several. */
export function MeetMessageMore({
  personId,
  onNever,
  onApproveMany,
}: {
  personId: string;
  onNever: () => void;
  /** Missing when only one message waits. */
  onApproveMany?: () => void;
}) {
  const people = usePeople();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const address =
    people.status === "ready"
      ? people.data.find((p) => p.id === personId)?.email?.address
      : undefined;
  const items = [
    ...(address ? [{ key: "never", label: "Never contact", onSelect: () => setAsking(true) }] : []),
    ...(onApproveMany ? [{ key: "many", label: "Approve several", onSelect: onApproveMany }] : []),
  ];
  if (items.length === 0) return null;

  async function confirm() {
    const entry = address ? neverEntry(address) : null;
    if (!entry) return setFailed(true);
    setBusy(true);
    setFailed(false);
    try {
      await addNeverContact(entry);
      setAsking(false);
      onNever();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Menu
        label="More"
        trigger="More"
        items={items}
        triggerClassName="inline-flex h-8 items-center rounded-sm border border-solid border-line-strong bg-surface px-3 text-xs text-ink-muted max-sm:h-11"
      />
      <Modal open={asking} onClose={() => setAsking(false)} title="Never contact them?">
        <p className="break-words text-sm text-ink">
          Nothing is ever sent to {address}, and searches leave them out.
        </p>
        {failed ? <Notice tone="error">Could not save that. Try again.</Notice> : null}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="quiet" className="border-solid" onClick={() => setAsking(false)}>
            Cancel
          </Button>
          <Button loading={busy} onClick={() => void confirm()}>
            Never contact
          </Button>
        </div>
      </Modal>
    </>
  );
}
