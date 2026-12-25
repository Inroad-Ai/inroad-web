"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { addNeverContact } from "@/lib/data/do-not-contact";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { usePeople } from "@/lib/data/people";
import { neverEntry } from "@/lib/do-not-contact";
import { useGoals } from "@/lib/workspace/goals";

export function NeverContactButton({ personId, onDone }: { personId: string; onDone: () => void }) {
  const people = usePeople();
  const { active } = useGoals();
  const contacts = useFounderContacts(active?.journey === "founder" ? active.id : null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const address =
    (people.status === "ready"
      ? people.data.find((p) => p.id === personId)?.email?.address
      : undefined) ??
    (contacts.status === "ready"
      ? contacts.data.find((c) => c.person_id === personId)?.email
      : undefined);

  if (!address) return null;

  async function confirm(value: string) {
    const entry = neverEntry(value);
    if (!entry) return setFailed(true);
    setBusy(true);
    setFailed(false);
    try {
      await addNeverContact(entry);
      setAsking(false);
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex flex-wrap items-center gap-2">
      {asking ? (
        <>
          <span className="text-sm text-ink">Never write to {address} again?</span>
          <Button size="sm" loading={busy} onClick={() => void confirm(address)}>
            Yes, never
          </Button>
          <Button size="sm" variant="quiet" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => setAsking(true)}>
          Never contact
        </Button>
      )}
      {failed ? <Notice tone="error">Could not save that. Try again.</Notice> : null}
    </span>
  );
}
