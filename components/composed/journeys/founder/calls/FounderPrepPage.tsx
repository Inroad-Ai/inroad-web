"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { AimCard } from "@/components/composed/call/AimCard";
import { CallCard } from "@/components/composed/call/CallCard";
import { CallLines } from "@/components/composed/call/CallLines";
import { ChecklistCard } from "@/components/composed/call/ChecklistCard";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import { calendarFile } from "@/lib/data/calls";
import { prepareCall, savePrep } from "@/lib/data/founder-calls";
import type { FounderCall, Meeting } from "@/lib/founder/calls-api";
import { contactName } from "@/lib/founder/calls";
import { safeHref } from "@/lib/safe-href";

import { BookCall } from "./BookCall";
import { BackToDeals, CustomerGate } from "./CustomerGate";
import { PrepBand } from "./PrepBand";

const errorText = (caught: unknown) =>
  caught instanceof Error ? caught.message : "Something went wrong.";

function download(name: string, meeting: Meeting) {
  const file = calendarFile(name, meeting as Parameters<typeof calendarFile>[1]);
  if (!file) return;
  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "call.ics";
  link.click();
  URL.revokeObjectURL(url);
}

function About({ call }: { call: FounderCall }) {
  const proof = call.proofs[0];
  const href = safeHref(proof?.url);
  return (
    <CallCard title={`About ${contactName(call)}`}>
      <div className="flex gap-3">
        <Avatar name={call.name} size="lg" />
        <div className="min-w-0 break-words text-sm text-ink">
          <p>{call.why}</p>
          {proof ? (
            <p className="mt-2 text-ink-muted">
              “{proof.quote}”{" "}
              {href ? (
                <TextLink href={href} external>
                  Where we read it
                </TextLink>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>
    </CallCard>
  );
}

function Body({ goalId, call }: { goalId: string; call: FounderCall }) {
  const { id } = useParams<{ id: string }>();
  const [busy, setBusy] = useState(false);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const meeting = call.meeting;
  const doneHref = `/companies/${id}/done`;
  const person = call.person_id;

  async function prepare() {
    setBusy(true);
    setError(null);
    try {
      await prepareCall(goalId, person);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  if (!meeting) {
    return (
      <div className="mx-auto grid w-full max-w-reading gap-4">
        <p className="text-base text-ink-muted">
          Add the time you agreed with {call.name}. Then we help you get ready.
        </p>
        <BookCall goalId={goalId} personId={person} meeting={null} />
      </div>
    );
  }

  const prep = meeting.prep;
  const done = meeting.status === "done";

  return (
    <div className="grid gap-4">
      <PrepBand call={call} meeting={meeting} doneHref={doneHref} onMove={() => setMoving(true)} />
      {moving && !done ? (
        <BookCall
          goalId={goalId}
          personId={person}
          meeting={meeting}
          onDone={() => setMoving(false)}
        />
      ) : null}
      {error ? <Notice boxed>{error}</Notice> : null}
      <div className="grid items-start gap-4 lg:grid-cols-call">
        <div className="grid min-w-0 gap-4">
          {prep ? (
            <>
              <AimCard
                aim={prep.aim}
                locked={done}
                onSave={(aim) => savePrep(goalId, person, { aim })}
                errorText={errorText}
              />
              <CallLines
                name={contactName(call)}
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
                We use what we read about {call.company} and what you told us about your product.
                Lines we cannot back up are left out.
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
          <About call={call} />
          {prep?.checklist?.length ? (
            <ChecklistCard
              key={prep.made_at}
              saved={prep.checklist}
              locked={done}
              onSave={(checklist) =>
                savePrep(goalId, person, {
                  checklist: checklist.map((item) => ({ ...item, done: item.done ?? false })),
                })
              }
              errorText={errorText}
            />
          ) : null}
          <CallCard title="Right after the call">
            <p className="mb-3 text-sm text-ink-muted">
              Write how it went in a few lines. We suggest what was promised and the next step.
            </p>
            <Button
              href={doneHref}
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

export function FounderPrepPage() {
  return (
    <CustomerGate title="Call">
      {(goalId, call) => (
        <>
          <PageHeader
            title="Call"
            icon={<BackToDeals />}
            actions={
              call.meeting ? (
                <Button
                  type="button"
                  variant="quiet"
                  size="sm"
                  className="border-solid max-sm:h-11 max-sm:w-11"
                  icon={<Ic n="cal" />}
                  onClick={() => call.meeting && download(call.name, call.meeting)}
                >
                  <span className="max-sm:sr-only">Put notes in my calendar</span>
                </Button>
              ) : null
            }
          />
          <Body key={call.person_id} goalId={goalId} call={call} />
        </>
      )}
    </CustomerGate>
  );
}
