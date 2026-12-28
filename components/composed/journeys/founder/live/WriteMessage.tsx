"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { startContact, useFounderContacts } from "@/lib/data/founder-outreach";
import { waysToReach } from "@/lib/founder/customers";
import { contactFor, statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const TONE: Record<Exclude<ContactStatus, "none">, BadgeTone> = {
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

/** Writing to any customer: it saves the customer as a person, then opens the editor.
 * Nothing is written or sent until the founder asks there. */
export function WriteMessage({
  target,
  runId,
  customer,
  compact = false,
  showStatus = true,
}: {
  target: ProductRef;
  /** The run whose read made the list on screen (`listRunId`). */
  runId: string;
  customer: FounderCustomer;
  /** A smaller button for a table row. */
  compact?: boolean;
  /** Off where the row already shows the message status next to the button. */
  showStatus?: boolean;
}) {
  const router = useRouter();
  const contacts = useFounderContacts(target.goalId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const contact =
    contacts.status === "ready" ? contactFor(contacts.data, target.productId, customer) : null;
  const hasMessage = contact !== null && contact.status !== "none";
  // No address, page or phone, and none typed since.
  const noWay = !hasMessage && !contact?.email && waysToReach(customer).length === 0;

  async function open() {
    setError(null);
    if (contact) return router.push(`/messages/new?person=${contact.person_id}`);
    setBusy(true);
    try {
      const started = await startContact(target.goalId, target.productId, runId, customer);
      router.push(`/messages/new?person=${started.person_id}`);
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
        {hasMessage && showStatus ? (
          <span className={compact ? "flex" : "flex max-sm:hidden"}>
            <Badge tone={TONE[contact.status as Exclude<ContactStatus, "none">]} dot>
              {statusLabel(contact.status)}
            </Badge>
          </span>
        ) : null}
        <Button
          size={compact ? "sm" : undefined}
          variant={compact || noWay ? "quiet" : undefined}
          loading={busy}
          disabled={contacts.status === "loading"}
          onClick={() => void open()}
        >
          {hasMessage ? "Open message" : noWay ? "Add an address and write" : "Write a message"}
        </Button>
      </div>
      {noWay ? <p className="text-sm text-ink-muted">No way to reach them yet.</p> : null}
      {error ? (
        <Notice tone="error" boxed>
          {error}
        </Notice>
      ) : null}
    </div>
  );
}
