"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { callTime } from "@/lib/data/conversations";
import { actionError, prepareCall } from "@/lib/data/meet-people";
import { safeHref } from "@/lib/safe-href";

import { MeetGate } from "./MeetGate";
import { PersonGate } from "./PersonGate";

function Source({ source }: { source: string }) {
  const href = safeHref(source);
  return (
    <p className="text-xs text-ink-muted">
      Source:{" "}
      {href ? (
        <TextLink href={href} external>
          {source}
        </TextLink>
      ) : (
        source
      )}
    </p>
  );
}

function Body({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const meeting = person.meeting;
  const prep = meeting?.prep;

  if (!meeting) {
    return (
      <EmptyBlock
        title="No call booked yet"
        action={
          <Button href={`/conversations/${person.id}`} size="sm">
            Add the time
          </Button>
        }
      >
        Once you agree on a time, this page helps you get ready.
      </EmptyBlock>
    );
  }

  async function prepare() {
    setBusy(true);
    setError(null);
    try {
      await prepareCall(goalId, person.id);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid max-w-3xl gap-4">
      <div>
        <h2 className="text-lg font-sans-semibold text-ink">{person.name}</h2>
        <p className="text-sm text-ink-muted">
          {[person.title, person.org].filter(Boolean).join(", ")}
        </p>
        <p className="text-sm text-ink">
          {callTime(meeting.starts_at)}, {meeting.duration_minutes} minutes
          {meeting.place ? `, ${meeting.place}` : ""}
        </p>
        {safeHref(meeting.link) ? (
          <TextLink href={meeting.link as string} external className="text-sm">
            Join the call
          </TextLink>
        ) : null}
      </div>
      {prep ? (
        <>
          <Panel title="Your aim">
            <p className="text-sm text-ink">{prep.aim}</p>
          </Panel>
          <Panel title="Things to say">
            {prep.say?.length ? (
              <ol className="grid list-decimal gap-3 pl-5 text-sm text-ink">
                {prep.say.map((line) => (
                  <li key={line.text}>
                    <p>{line.text}</p>
                    {line.source ? <Source source={line.source} /> : null}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-muted">We know too little to suggest anything.</p>
            )}
          </Panel>
          <Panel title="They may ask">
            {prep.they_may_ask?.length ? (
              <dl className="grid gap-3 text-sm">
                {prep.they_may_ask.map((item) => (
                  <div key={item.question}>
                    <dt className="font-sans-semibold text-ink">{item.question}</dt>
                    <dd className="text-ink-muted">{item.answer ?? "No answer saved."}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-ink-muted">Nothing to suggest.</p>
            )}
          </Panel>
        </>
      ) : (
        <EmptyBlock title="Nothing prepared yet">
          We use what is already saved about you and them. Lines we cannot back up are left out.
        </EmptyBlock>
      )}
      {error ? <Notice boxed>{error}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={prep ? "quiet" : "primary"}
          loading={busy}
          onClick={() => void prepare()}
        >
          {prep ? "Prepare it again" : "Prepare this call"}
        </Button>
        <Button href={`/conversations/${person.id}/after`} size="sm" variant="quiet">
          After the call
        </Button>
      </div>
    </div>
  );
}

export function BeforeCallPage() {
  const { personId } = useParams<{ personId: string }>();
  return (
    <Screen>
      <PageHeader
        title="Before the call"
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
