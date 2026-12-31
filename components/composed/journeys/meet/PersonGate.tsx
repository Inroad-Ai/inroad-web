"use client";

import type { ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";

/** One person of the goal, with loading, error and not-found states. */
export function PersonGate({
  goalId,
  personId,
  loading,
  children,
}: {
  goalId: string;
  personId: string;
  /** Shapes that match the page while it loads. */
  loading?: ReactNode;
  children: (person: MeetPerson, people: MeetPerson[]) => ReactNode;
}) {
  // The forms on these pages start from what is read here, so an older answer would be
  // saved back over newer words.
  const state = useMeetGoalPeople(goalId, { kept: false });
  if (state.status === "loading")
    return <>{loading ?? <Skeleton className="h-64 rounded-card" />}</>;
  if (state.status === "error") {
    return (
      <ErrorBlock
        what="this person"
        message={state.message}
        onRetry={state.reload}
        back={{ href: "/conversations", label: "Back to conversations" }}
      />
    );
  }
  const people: MeetPerson[] = uniquePeople(state.data);
  const person = people.find((p) => p.id === personId);
  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button className="border-solid" href="/conversations" size="sm" variant="quiet">
            Back to conversations
          </Button>
        }
      >
        They may belong to another goal.
      </EmptyBlock>
    );
  }
  return <>{children(person, people)}</>;
}
