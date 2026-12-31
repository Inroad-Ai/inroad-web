"use client";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePhone } from "@/hooks/useNarrow";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { setContacted, setNotRelevant, useMeetGoalPeople } from "@/lib/data/meet-people";
import { mainAction } from "@/lib/data/meet-list";
import { isInTouch, isNotRelevant, uniquePeople } from "@/lib/data/meet-people-view";

import { DrawerFrame } from "./DrawerFrame";
import { MeetPersonBody } from "./MeetPersonBody";
import { useAction } from "./useAction";

function Actions({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const action = useAction();
  const turnedDown = isNotRelevant(person);
  const main = mainAction(person);
  return (
    <>
      {main ? (
        <Button
          size="sm"
          className="max-sm:h-11"
          href={main.href}
          icon={<Ic n={main.icon} size="s" />}
        >
          {main.label}
        </Button>
      ) : null}
      {!isInTouch(person) && !turnedDown ? (
        <Button
          size="sm"
          variant="quiet"
          className="border-solid max-sm:h-11"
          disabled={action.busy}
          onClick={() => void action.run(() => setContacted(goalId, person.id))}
        >
          Mark as contacted
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        className="max-sm:h-11"
        disabled={action.busy}
        onClick={() => void action.run(() => setNotRelevant(goalId, person.id, !turnedDown))}
      >
        {turnedDown ? "Bring back" : "Leave out"}
      </Button>
      {action.error ? <Notice>{action.error}</Notice> : null}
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
  const phone = usePhone();
  const state = useMeetGoalPeople(goalId);
  const person =
    state.status === "ready" ? uniquePeople(state.data).find((p) => p.id === id) : undefined;
  return (
    <DrawerFrame
      // The name is the first line below, so a phone does not print it twice.
      title={phone ? "Person" : (person?.name ?? "Person")}
      onClose={onClose}
      footer={person ? <Actions person={person} goalId={goalId} /> : null}
    >
      {state.status === "loading" ? (
        <Skeleton className="h-64 rounded-card" />
      ) : state.status === "error" ? (
        <ErrorBlock what="this person" message={state.message} onRetry={state.reload} />
      ) : person ? (
        <MeetPersonBody person={person} goalId={goalId} />
      ) : (
        <EmptyBlock
          title="We could not find that person"
          action={
            <Button size="sm" className="border-solid" variant="quiet" onClick={onClose}>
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
