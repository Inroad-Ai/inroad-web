"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMeetPerson } from "@/hooks/useMeetPerson";

import { BackButton } from "./BackButton";
import { MeetGate } from "./MeetGate";
import { MetSummary } from "./MetSummary";
import { OutcomeForm } from "./OutcomeForm";
import { PersonGate } from "./PersonGate";

const loading = (
  <div aria-busy="true" aria-label="Loading" className="grid gap-4">
    <Skeleton className="h-48 w-full rounded-card" />
    <div className="grid gap-4 lg:grid-cols-call">
      <Skeleton className="h-56 w-full rounded-card" />
      <Skeleton className="h-40 w-full rounded-card" />
    </div>
  </div>
);

export function AfterCallPage() {
  const { personId } = useParams<{ personId: string }>();
  const found = useMeetPerson(personId);
  const [editing, setEditing] = useState(false);
  const done = found?.meeting?.status === "done";
  return (
    <Screen>
      <PageHeader
        title={found?.name ?? "After the call"}
        icon={<BackButton />}
        actions={
          done && !editing ? (
            <Button
              type="button"
              variant="quiet"
              size="sm"
              className="border-solid max-sm:h-11 max-sm:w-11"
              icon={<Ic n="pen" />}
              onClick={() => setEditing(true)}
            >
              <span className="max-sm:sr-only">Add a note</span>
            </Button>
          ) : null
        }
      />
      <MeetGate>
        {(goal) => (
          <PersonGate goalId={goal.id} personId={personId} loading={loading}>
            {(person, people) => {
              if (!person.meeting) {
                return (
                  <EmptyBlock
                    title="No call booked yet"
                    action={
                      <Button href={`/conversations/${person.id}`} className="max-sm:h-11">
                        Add the time
                      </Button>
                    }
                  >
                    Add the time of the call first.
                  </EmptyBlock>
                );
              }
              return person.meeting.status === "done" && !editing ? (
                <MetSummary key={person.id} person={person} people={people} goalId={goal.id} />
              ) : (
                <OutcomeForm
                  key={person.id}
                  person={person}
                  goalId={goal.id}
                  onClose={() => setEditing(false)}
                />
              );
            }}
          </PersonGate>
        )}
      </MeetGate>
    </Screen>
  );
}
