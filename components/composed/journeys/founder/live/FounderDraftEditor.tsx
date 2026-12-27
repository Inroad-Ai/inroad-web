"use client";

import {
  LiveDraftEditor,
  type EditorContext,
  type Recipient,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import { useConnections } from "@/hooks/useConnections";
import type { FounderContact } from "@/lib/api-client/client";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import type { GmailState } from "@/lib/founder/outreach";
import { useGoals } from "@/lib/workspace/goals";

import { FollowUps } from "./FollowUps";
import { MessageUses } from "./MessageUses";
import { ReachActions } from "./ReachActions";
import { ReachTo } from "./ReachTo";

export function recipientOf(contact: FounderContact): Recipient {
  return {
    id: contact.person_id,
    name: contact.name,
    headline: contact.named_buyer
      ? [contact.title, contact.customer.name].filter(Boolean).join(" at ")
      : "the customer",
    website: contact.customer.url,
    email: contact.email
      ? {
          address: contact.email,
          status: contact.email_status ?? "unknown",
          provider: null,
        }
      : undefined,
  };
}

function useGmail(): GmailState {
  const { connections, loading } = useConnections();
  if (loading) return "loading";
  return connections.some((c) => c.provider === "gmail" && c.status === "connected")
    ? "connected"
    : "missing";
}

/** The write drawer and thread for a customer the founder chose: who it goes to and how, the
 * message, one main button, then follow-ups. Anyone else on a founder goal, such as a person an
 * older search found, is written to as before. */
export function FounderDraftEditor({
  personId,
  compact = false,
  sequence = 0,
}: {
  personId: string;
  compact?: boolean;
  sequence?: number;
}) {
  const { active } = useGoals();
  const goalId = active?.id ?? null;
  const contacts = useFounderContacts(goalId);
  const gmail = useGmail();

  if (contacts.status === "loading") return <p className="text-sm text-ink-muted">Loading.</p>;
  const contact =
    contacts.status === "ready" ? contacts.data.find((c) => c.person_id === personId) : undefined;
  if (!contact || !goalId) {
    return <LiveDraftEditor personId={personId} compact={compact} sequence={sequence} />;
  }
  const recipient = recipientOf(contact);
  const actions = (context: EditorContext) => (
    <ReachActions contact={contact} context={context} gmail={gmail} />
  );
  return (
    <LiveDraftEditor
      personId={personId}
      compact={compact}
      recipient={recipient}
      autoWrite
      to={<ReachTo contact={contact} goalId={goalId} gmail={gmail} />}
      below={
        <>
          {contact.email && contact.status !== "replied" ? (
            <FollowUps personId={personId} recipient={recipient} actions={actions} />
          ) : null}
          <details className="group">
            <summary className="cursor-pointer text-sm text-ink-muted hover:text-ink">
              What this message uses
            </summary>
            <div className="mt-3">
              <MessageUses contact={contact} />
            </div>
          </details>
        </>
      }
      actions={actions}
    />
  );
}
