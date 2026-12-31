"use client";

import {
  LiveDraftEditor,
  type LetterContext,
  type Recipient,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import {
  FounderLetter,
  type LetterMarks,
} from "@/components/composed/journeys/founder/emails/FounderLetter";
import { SoundChange } from "@/components/composed/journeys/founder/emails/SoundChange";
import { Skeleton } from "@/components/ui/Skeleton";
import { useConnections } from "@/hooks/useConnections";
import type { FounderContact } from "@/lib/api-client/client";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import type { GmailState } from "@/lib/founder/outreach";
import { useGoals } from "@/lib/workspace/goals";

import { FollowUps } from "./FollowUps";
import { MessageUses } from "./MessageUses";
import { ReachActions } from "./ReachActions";
import { NoAddressYet } from "./NoAddressYet";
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

/** What the Emails page adds around the letter: the proofs beside it and the next email. */
export interface EmailDesk {
  marks: LetterMarks;
  onNext?: () => void;
}

/** The email for a customer the founder chose: who it goes to, the letter, what to do with it,
 * then follow-ups. Anyone else on a founder goal, such as a person an older search found, is
 * written to as before. */
export function FounderDraftEditor({
  personId,
  compact = false,
  sequence = 0,
  desk,
}: {
  personId: string;
  compact?: boolean;
  sequence?: number;
  desk?: EmailDesk;
}) {
  const { active } = useGoals();
  const goalId = active?.id ?? null;
  const contacts = useFounderContacts(goalId);
  const gmail = useGmail();

  if (contacts.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  const contact =
    contacts.status === "ready" ? contacts.data.find((c) => c.person_id === personId) : undefined;
  if (!contact || !goalId) {
    return <LiveDraftEditor personId={personId} compact={compact} sequence={sequence} />;
  }
  if (!contact.email && contact.status === "none") {
    return <NoAddressYet contact={contact} goalId={goalId} gmail={gmail} />;
  }
  const recipient = recipientOf(contact);
  const letter = (context: LetterContext) => (
    <div className="grid grid-cols-1 gap-6">
      <FounderLetter
        context={context}
        head={<ReachTo contact={contact} goalId={goalId} gmail={gmail} bare />}
        marks={desk?.marks}
        footer={({ editing, toggle }) => (
          <ReachActions
            contact={contact}
            context={context}
            gmail={gmail}
            editing={editing}
            onEdit={toggle}
            onNext={desk?.onNext}
          />
        )}
      />
      {context.blocked || context.draft.sentAt ? null : (
        <SoundChange
          key={`${personId}:${sequence}`}
          goalId={goalId}
          personId={personId}
          body={context.body}
          disabled={context.holding || context.busy}
          onChange={(body) => {
            context.setNote(null);
            context.setBody(body);
          }}
          onKeep={context.saveText}
        />
      )}
    </div>
  );
  return (
    <LiveDraftEditor
      personId={personId}
      sequence={sequence}
      compact={compact}
      recipient={recipient}
      autoWrite={sequence === 0 && Boolean(contact.email)}
      to={<ReachTo contact={contact} goalId={goalId} gmail={gmail} />}
      renderLetter={letter}
      below={
        <>
          {sequence === 0 && contact.email && contact.status !== "replied" ? (
            <FollowUps contact={contact} recipient={recipient} gmail={gmail} />
          ) : null}
          {desk ? null : (
            <details className="group">
              <summary className="cursor-pointer touch:py-3 text-sm text-ink-muted hover:text-ink">
                What this email uses
              </summary>
              <div className="mt-3">
                <MessageUses contact={contact} />
              </div>
            </details>
          )}
        </>
      }
    />
  );
}
