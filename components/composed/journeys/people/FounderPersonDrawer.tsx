"use client";

import { EmailStatusBadge } from "@/components/composed/email/EmailStatusBadge";
import { MessageUses } from "@/components/composed/journeys/founder/live/MessageUses";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderContacts } from "@/lib/data/founder-outreach";

import { DrawerFrame } from "./DrawerFrame";

export function FounderPersonDrawer({
  id,
  goalId,
  onClose,
}: {
  id: string;
  goalId: string;
  onClose: () => void;
}) {
  const state = useFounderContacts(goalId);
  const contact = state.status === "ready" ? state.data.find((c) => c.person_id === id) : undefined;
  return (
    <DrawerFrame
      title={contact?.name ?? "Person"}
      onClose={onClose}
      footer={
        contact ? (
          <Button size="sm" href={`/messages/new?person=${id}`}>
            Open message
          </Button>
        ) : null
      }
    >
      {state.status === "loading" ? (
        <Skeleton className="h-64 rounded-card" />
      ) : state.status === "error" ? (
        <ErrorBlock what="this person" message={state.message} onRetry={state.reload} />
      ) : !contact ? (
        <EmptyBlock
          title="We could not find that person"
          action={
            <Button href="/contacts" variant="quiet" size="sm">
              Open people
            </Button>
          }
        >
          They may have been removed from your list.
        </EmptyBlock>
      ) : (
        <>
          <p className="text-sm text-ink-muted">
            {[contact.title, contact.customer.name].filter(Boolean).join(", ")}
          </p>
          {contact.email ? (
            <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
              <span className="break-all">{contact.email}</span>
              <EmailStatusBadge status={contact.email_status ?? "unknown"} />
            </p>
          ) : null}
          {contact.customer.why ? (
            <Panel title="Why this customer">
              <p className="text-sm text-ink">{contact.customer.why}</p>
            </Panel>
          ) : null}
          <MessageUses contact={contact} />
        </>
      )}
    </DrawerFrame>
  );
}
