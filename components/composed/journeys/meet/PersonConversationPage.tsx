"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { callIsOver } from "@/lib/data/conversations";
import { actionError, markAnswered } from "@/lib/data/meet-people";
import { conversationOf } from "@/lib/data/meet-people-view";

import { CONVERSATION_LABEL } from "../people/meet-row";
import { CallTime } from "./CallTime";
import { MeetGate } from "./MeetGate";
import { PersonGate } from "./PersonGate";
import { ReplyHelper } from "./ReplyHelper";

function Answered({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function mark() {
    setBusy(true);
    setError(null);
    try {
      await markAnswered(goalId, person.id);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid justify-items-start gap-2">
      <Button size="sm" variant="quiet" loading={busy} onClick={() => void mark()}>
        Mark as answered
      </Button>
      <p className="text-sm text-ink-muted">
        Use this if they answered somewhere Inroad cannot see.
      </p>
      {error ? <Notice>{error}</Notice> : null}
    </div>
  );
}

function Body({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const at = conversationOf(person);
  const over = at === "call_booked" && person.meeting ? callIsOver(person.meeting) : false;
  return (
    <div className="grid max-w-3xl gap-4">
      <Panel>
        <p className="font-sans-semibold text-ink">{person.name}</p>
        <p className="text-sm text-ink-muted">
          {[person.title, person.org, person.place].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-2 text-sm text-ink">
          Where it is: {at === "none" ? "Not started" : CONVERSATION_LABEL[at]}
        </p>
        {over ? (
          <p className="mt-1 text-sm text-ink">The time of this call has passed. How did it go?</p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button href={`/contacts/${person.id}`} size="xs" variant="quiet">
            Open their page
          </Button>
          {at === "call_booked" ? (
            <Button
              href={`/conversations/${person.id}/before`}
              size="xs"
              variant={over ? "quiet" : "primary"}
            >
              Before the call
            </Button>
          ) : null}
          {at === "call_booked" || at === "met" ? (
            <Button
              href={`/conversations/${person.id}/after`}
              size="xs"
              variant={over ? "primary" : "quiet"}
            >
              After the call
            </Button>
          ) : null}
        </div>
      </Panel>
      {at === "none" || at === "written" || at === "sent" ? (
        <Answered person={person} goalId={goalId} />
      ) : null}
      <ReplyHelper person={person} goalId={goalId} />
      <CallTime key={person.id} person={person} goalId={goalId} />
    </div>
  );
}

export function PersonConversationPage() {
  const { personId } = useParams<{ personId: string }>();
  return (
    <Screen>
      <PageHeader
        title="Conversation"
        actions={
          <Button href="/conversations" variant="quiet" size="sm">
            Back
          </Button>
        }
      />
      <MeetGate>
        {(goal) => (
          <PersonGate goalId={goal.id} personId={personId}>
            {(person) => <Body key={person.id} person={person} goalId={goal.id} />}
          </PersonGate>
        )}
      </MeetGate>
    </Screen>
  );
}
