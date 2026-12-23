"use client";

import { useState } from "react";

import { useWrite } from "@/components/composed/journeys/messages/WriteDrawer";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { startContact, useFounderContacts } from "@/lib/data/founder-outreach";
import { contactFor, statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const TONE: Record<Exclude<ContactStatus, "none">, BadgeTone> = {
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

/** Writing to any customer: it saves the customer as a person, then opens the write drawer.
 * Nothing is written or sent until the founder asks in the drawer. */
export function WriteMessage({
  target,
  runId,
  customer,
  onOpen,
  compact = false,
}: {
  target: ProductRef;
  runId: string;
  customer: FounderCustomer;
  /** Called as the writer opens, so a panel under it can close first. */
  onOpen?: () => void;
  /** A smaller button for a table row. */
  compact?: boolean;
}) {
  const write = useWrite();
  const contacts = useFounderContacts(target.goalId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const contact =
    contacts.status === "ready" ? contactFor(contacts.data, target.productId, customer) : null;
  const hasMessage = contact !== null && contact.status !== "none";

  async function open() {
    setError(null);
    if (contact) {
      onOpen?.();
      write.open(contact.person_id);
      return;
    }
    setBusy(true);
    try {
      const started = await startContact(target.goalId, target.productId, runId, customer.rank);
      onOpen?.();
      write.open(started.person_id);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not start the message. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        {hasMessage ? (
          <Badge tone={TONE[contact.status as Exclude<ContactStatus, "none">]} dot>
            {statusLabel(contact.status)}
          </Badge>
        ) : null}
        <Button
          size={compact ? "sm" : undefined}
          variant={compact ? "quiet" : undefined}
          loading={busy}
          disabled={contacts.status === "loading"}
          onClick={() => void open()}
        >
          {hasMessage ? "Open message" : "Write a message"}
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
