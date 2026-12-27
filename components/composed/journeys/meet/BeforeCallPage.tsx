"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMeetPerson } from "@/hooks/useMeetPerson";
import type { CallMeeting, CallPerson } from "@/lib/api-client/meet-calls-pending";
import { calendarFile } from "@/lib/data/calls";
import { cardLine, firstName } from "@/lib/data/conversations";
import { actionError, prepareCall } from "@/lib/data/meet-people";

import { BackButton } from "./BackButton";
import { CallAim } from "./CallAim";
import { CallBand } from "./CallBand";
import { CallCard } from "./CallCard";
import { CallChecklist } from "./CallChecklist";
import { CallLines } from "./CallLines";
import { MeetGate } from "./MeetGate";
import { PersonGate } from "./PersonGate";

function download(name: string, meeting: CallMeeting) {
  const file = calendarFile(name, meeting);
  if (!file) return;
  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "call.ics";
  link.click();
  URL.revokeObjectURL(url);
}

function Body({ person, goalId }: { person: CallPerson; goalId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const meeting = person.meeting;

  if (!meeting) {
    return (
      <EmptyBlock
        title="No call booked yet"
        action={
          <Button href={`/conversations/${person.id}`} className="max-sm:h-11">
            Add the time
          </Button>
        }
      >
        Once you agree on a time, this page helps you get ready.
      </EmptyBlock>
    );
  }

  const prep = meeting.prep;
  const done = meeting.status === "done";
  const first = firstName(person.name);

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
    <div className="grid gap-4">
      <CallBand person={person} meeting={meeting} />
      {error ? <Notice boxed>{error}</Notice> : null}
      <div className="grid items-start gap-4 lg:grid-cols-call">
        <div className="grid min-w-0 gap-4">
          {prep ? (
            <>
              <CallAim goalId={goalId} personId={person.id} aim={prep.aim} locked={done} />
              <CallLines
                name={person.name}
                prep={prep}
                action={
                  done ? null : (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="max-sm:h-11"
                      loading={busy}
                      onClick={() => void prepare()}
                    >
                      Prepare it again
                    </Button>
                  )
                }
              />
            </>
          ) : (
            <CallCard title="Nothing prepared yet">
              <p className="mb-3 text-sm text-ink-muted">
                We use what is already saved about you and them. Lines we cannot back up are left
                out.
              </p>
              <Button
                type="button"
                className="max-sm:h-11"
                loading={busy}
                onClick={() => void prepare()}
              >
                Prepare this call
              </Button>
            </CallCard>
          )}
        </div>
        <aside className="grid min-w-0 gap-4">
          <CallCard title={`About ${first}`}>
            <div className="flex gap-3">
              <Avatar name={person.name} size="lg" />
              <p className="min-w-0 break-words text-sm text-ink">
                {person.why || cardLine(person) || "We know little about them yet."}
              </p>
            </div>
          </CallCard>
          {prep?.checklist?.length ? (
            <CallChecklist
              key={prep.made_at}
              goalId={goalId}
              personId={person.id}
              saved={prep.checklist}
              locked={done}
            />
          ) : null}
          <CallCard title="Right after the call">
            <p className="mb-3 text-sm text-ink-muted">
              Write how it went in a few lines. We suggest what was promised and the next step.
            </p>
            <Button
              href={`/conversations/${person.id}/after`}
              variant="quiet"
              className="border-solid max-sm:h-11"
              icon={<Ic n="pen" />}
            >
              Tell me how it went
            </Button>
          </CallCard>
        </aside>
      </div>
    </div>
  );
}

const loading = (
  <div aria-busy="true" aria-label="Loading" className="grid gap-4">
    <Skeleton className="h-28 w-full rounded-card" />
    <div className="grid gap-4 lg:grid-cols-call">
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
      <Skeleton className="h-48 w-full rounded-card" />
    </div>
  </div>
);

export function BeforeCallPage() {
  const { personId } = useParams<{ personId: string }>();
  const found = useMeetPerson(personId);
  const meeting = found?.meeting;
  return (
    <Screen>
      <PageHeader
        title="Call"
        icon={<BackButton />}
        actions={
          found && meeting ? (
            <Button
              type="button"
              variant="quiet"
              size="sm"
              className="border-solid max-sm:h-11 max-sm:w-11"
              icon={<Ic n="cal" />}
              onClick={() => download(found.name, meeting)}
            >
              <span className="max-sm:sr-only">Put it in my calendar</span>
            </Button>
          ) : null
        }
      />
      <MeetGate>
        {(goal) => (
          <PersonGate goalId={goal.id} personId={personId} loading={loading}>
            {(person) => <Body key={person.id} person={person} goalId={goal.id} />}
          </PersonGate>
        )}
      </MeetGate>
    </Screen>
  );
}
