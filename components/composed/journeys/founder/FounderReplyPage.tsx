"use client";

import { useParams } from "next/navigation";

import { Screen, EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useFounderContacts } from "@/lib/data/founder-outreach";

import { FounderReplyDesk } from "./FounderReplyDesk";
import { GoalGate, LoadingRows } from "./live/GoalGate";

function Loaded({ goalId, personId }: { goalId: string; personId: string }) {
  const contacts = useFounderContacts(goalId);
  if (contacts.status === "loading") return <LoadingRows label="Loading the conversation" />;
  if (contacts.status === "error") {
    return (
      <>
        <PageHeader title="Conversation" />
        <EmptyBlock
          title="This conversation did not load"
          action={
            <Button variant="quiet" size="sm" onClick={contacts.reload}>
              Try again
            </Button>
          }
        >
          {contacts.message}
        </EmptyBlock>
      </>
    );
  }
  const contact = contacts.data.find((c) => c.person_id === personId);
  if (!contact) {
    return (
      <>
        <PageHeader title="Conversation" />
        <EmptyBlock
          title="You have not written to them yet"
          action={
            <Button href="/messages" variant="quiet" size="sm">
              Back to your emails
            </Button>
          }
        >
          A reply can be written for a customer you started a message to.
        </EmptyBlock>
      </>
    );
  }
  return <FounderReplyDesk key={contact.person_id} goalId={goalId} contact={contact} />;
}

export function FounderReplyPage() {
  const { personId } = useParams<{ personId: string }>();
  return (
    <Screen>
      <GoalGate title="Conversation">
        {(goalId) => <Loaded goalId={goalId} personId={personId} />}
      </GoalGate>
    </Screen>
  );
}
