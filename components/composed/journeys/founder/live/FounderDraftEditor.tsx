"use client";

import {
  LiveDraftEditor,
  type Recipient,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import type { FounderContact } from "@/lib/api-client/client";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { useGoals } from "@/lib/workspace/goals";

import { MessageUses } from "./MessageUses";
import { ReachActions } from "./ReachActions";

const TRUST: Record<string, "Verified" | "Likely" | "Unverified"> = {
  verified: "Verified",
  published: "Likely",
};

export function recipientOf(contact: FounderContact): Recipient {
  return {
    id: contact.person_id,
    name: contact.name,
    headline: contact.named_buyer
      ? [contact.title, contact.customer.name].filter(Boolean).join(" at ")
      : "the customer",
    email: contact.email
      ? {
          address: contact.email,
          trust: TRUST[contact.email_status ?? ""] ?? "Unverified",
          provider: "",
          readDaysAgo: 0,
        }
      : undefined,
  };
}

/** The write drawer and thread for a customer the founder chose: it writes the first message
 * once, shows what it used, and offers the ways to reach that customer. Anyone else on a founder
 * goal, such as a person an older search found, is written to as before. */
export function FounderDraftEditor({
  personId,
  compact = false,
}: {
  personId: string;
  compact?: boolean;
}) {
  const { active } = useGoals();
  const goalId = active?.id ?? null;
  const contacts = useFounderContacts(goalId);

  if (contacts.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  const contact =
    contacts.status === "ready" ? contacts.data.find((c) => c.person_id === personId) : undefined;
  if (!contact || !goalId) return <LiveDraftEditor personId={personId} compact={compact} />;
  return (
    <LiveDraftEditor
      personId={personId}
      compact={compact}
      recipient={recipientOf(contact)}
      autoWrite
      below={<MessageUses contact={contact} />}
      actions={(context) => <ReachActions contact={contact} goalId={goalId} context={context} />}
    />
  );
}
