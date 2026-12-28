"use client";

import { useSearchParams } from "next/navigation";

import { MeetGate } from "@/components/composed/journeys/meet/MeetGate";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { MIN_COMPARE, compareIds, compareRows, firstToMeet } from "@/lib/data/compare-people";
import { useMeetConnections, useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";

import { CompareFirst } from "./CompareFirst";
import { CompareTable } from "./CompareTable";

function Body({ goalId }: { goalId: string }) {
  const ids = compareIds(useSearchParams().get("people"));
  const state = useMeetGoalPeople(goalId);
  const connections = useMeetConnections(goalId);

  if (state.status === "error") {
    return <ErrorBlock what="your people" message={state.message} onRetry={state.reload} />;
  }
  if (state.status === "loading" || connections.status === "loading") {
    return <Skeleton className="h-96 rounded-card" />;
  }

  const everyone = uniquePeople(state.data);
  const people = ids.flatMap((id) => everyone.find((person) => person.id === id) ?? []);
  if (people.length < MIN_COMPARE) {
    return (
      <EmptyBlock
        title="Pick two or three people to compare"
        action={
          <Button size="sm" href="/contacts">
            Go to People
          </Button>
        }
      >
        Tick them on the People page, then choose Compare.
      </EmptyBlock>
    );
  }

  const paths = connections.status === "ready" ? connections.data.paths : null;
  const first = firstToMeet(people);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div>
        <h2 className="text-xl font-sans-semibold text-ink">Who should you meet first?</h2>
        <p className="mt-1 text-sm text-ink-muted">
          The same six questions for each person. A tick marks a good answer.
        </p>
      </div>
      <CompareTable
        people={people}
        rows={compareRows(people, paths)}
        firstId={first.kind === "person" ? first.person.id : null}
      />
      <CompareFirst first={first} />
    </div>
  );
}

export function ComparePage() {
  return (
    <Screen>
      <PageHeader
        title="Side by side"
        icon="users"
        info="Only what public pages and your profile say. What nobody found is shown as not known."
        actions={
          <Button size="sm" variant="quiet" href="/contacts">
            Compare other people
          </Button>
        }
      />
      <MeetGate>{(goal) => <Body key={goal.id} goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
