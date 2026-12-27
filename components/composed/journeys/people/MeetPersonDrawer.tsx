"use client";

import { useState } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import {
  actionError,
  setContacted,
  setNotRelevant,
  useMeetGoalPeople,
} from "@/lib/data/meet-people";
import { usableEmail } from "@/lib/data/email-rule";
import { isInTouch, isNotRelevant, uniquePeople } from "@/lib/data/meet-people-view";

import { DrawerFrame } from "./DrawerFrame";
import { MeetPersonBody } from "./MeetPersonBody";

function Actions({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const turnedDown = isNotRelevant(person);
  const inTouch = isInTouch(person);
  const written = Boolean(usableEmail(person));
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {inTouch || written ? (
        <Button
          size="sm"
          href={inTouch ? `/conversations/${person.id}` : `/messages/new?person=${person.id}`}
        >
          {inTouch ? "Open conversation" : "Read the message"}
        </Button>
      ) : null}
      {!inTouch && !turnedDown ? (
        <Button
          size="sm"
          variant="quiet"
          disabled={busy}
          onClick={() => void run(() => setContacted(goalId, person.id))}
        >
          Mark as contacted
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        disabled={busy}
        onClick={() => void run(() => setNotRelevant(goalId, person.id, !turnedDown))}
      >
        {turnedDown ? "Bring back" : "Not relevant"}
      </Button>
      {error ? <Notice>{error}</Notice> : null}
    </>
  );
}

export function MeetPersonDrawer({
  id,
  goalId,
  onClose,
}: {
  id: string;
  goalId: string;
  onClose: () => void;
}) {
  const state = useMeetGoalPeople(goalId);
  const person =
    state.status === "ready" ? uniquePeople(state.data).find((p) => p.id === id) : undefined;
  return (
    <DrawerFrame
      title={person?.name ?? "Person"}
      onClose={onClose}
      footer={person ? <Actions person={person} goalId={goalId} /> : null}
    >
      {state.status === "loading" ? (
        <Skeleton className="h-64" />
      ) : state.status === "error" ? (
        <ErrorBlock what="this person" message={state.message} onRetry={state.reload} />
      ) : person ? (
        <MeetPersonBody person={person} goalId={goalId} />
      ) : (
        <EmptyBlock
          title="We could not find that person"
          action={
            <Button size="sm" variant="quiet" onClick={onClose}>
              Back to people
            </Button>
          }
        >
          They may have been removed from this pipeline.
        </EmptyBlock>
      )}
    </DrawerFrame>
  );
}
