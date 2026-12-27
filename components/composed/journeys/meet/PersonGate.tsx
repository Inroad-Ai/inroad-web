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
  children,
}: {
  goalId: string;
  personId: string;
  children: (person: MeetPerson) => ReactNode;
}) {
  const state = useMeetGoalPeople(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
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
  const person = uniquePeople(state.data).find((p) => p.id === personId);
  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/conversations" size="sm" variant="quiet">
            Back to conversations
          </Button>
        }
      >
        They may belong to another goal.
      </EmptyBlock>
    );
  }
  return <>{children(person)}</>;
}
