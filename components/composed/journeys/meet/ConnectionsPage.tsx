"use client";

import { useState } from "react";

import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import type { Connections, MeetPerson } from "@/lib/api-client/meet-people";
import {
  drawingOf,
  drawnIds,
  inCommon,
  MOST_DRAWN,
  sharedPeople,
} from "@/lib/data/connections-view";
import { useMeetConnections, useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { useCurrentUser } from "@/lib/workspace/goals";

import { ConnectionPeopleList } from "./ConnectionPeopleList";
import { ConnectionsGraph } from "./ConnectionsGraph";
import { ConnectionSide, type Chosen } from "./ConnectionSide";
import { MeetEmpty } from "./MeetEmpty";
import { MeetGate } from "./MeetGate";

const FRAME = "grid items-start gap-5 lg:grid-cols-main-side";
const PANEL = "min-w-0 overflow-hidden rounded-card border border-line bg-glow";

function Loading() {
  return (
    <div className={FRAME} aria-busy="true" aria-label="Loading">
      <Skeleton className="h-wall !rounded-card" />
      <div className="grid gap-4">
        <Skeleton className="h-48 !rounded-card" />
        <Skeleton className="h-64 !rounded-card" />
        <Skeleton className="h-40 !rounded-card" />
      </div>
    </div>
  );
}

function Drawing({
  goalId,
  connections,
  people,
}: {
  goalId: string;
  connections: Connections;
  people: MeetPerson[];
}) {
  const finders = useEmailFinders();
  const { fullName } = useCurrentUser();
  const [picked, setPicked] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const ranked = [...people]
    .sort((a, b) => (b.rank ?? -1) - (a.rank ?? -1) || (b.fit ?? -1) - (a.fit ?? -1))
    .map((p) => p.id);
  const shared = sharedPeople(connections, ranked);
  const none = connections.none;
  // Everyone a path or the lists can name, drawn or not.
  const everyone = [
    ...shared,
    ...none,
    ...connections.paths.flatMap((p) => [
      { person_id: p.via_person_id, name: p.via_name },
      { person_id: p.to_person_id, name: p.to_name },
    ]),
  ];
  const known = everyone.some((p) => p.person_id === picked);
  const chosenId =
    (known ? picked : null) ?? shared[0]?.person_id ?? everyone[0]?.person_id ?? null;

  const path = connections.paths.find((p) => p.to_person_id === chosenId);
  const drawing = drawingOf(connections, shared, chosenId);
  const drawn = new Set(drawnIds(drawing));
  const alone = none.filter((p) => !drawn.has(p.person_id));
  const found = shared.find((p) => p.person_id === chosenId);
  const other = none.find((p) => p.person_id === chosenId);
  const named = everyone.find((p) => p.person_id === chosenId);
  const chosen: Chosen | null = found
    ? {
        id: found.person_id,
        name: found.name,
        title: found.title,
        org: found.org,
        text: found.text,
      }
    : other
      ? { id: other.person_id, name: other.name, title: other.title, org: other.org }
      : named
        ? { id: named.person_id, name: named.name }
        : null;

  return (
    <div className={FRAME}>
      <div className="grid min-w-0 gap-4">
        <section className={PANEL} aria-label="Drawing of how you are connected">
          {drawn.size ? (
            <ConnectionsGraph
              groups={drawing.groups}
              reached={drawing.reached}
              // Shared last, so their words win over the bare names.
              people={[...everyone].reverse()}
              paths={connections.paths}
              chosen={chosenId}
              userName={fullName || "You"}
              onChoose={setPicked}
            />
          ) : (
            <p className="px-6 py-16 text-center text-sm text-ink-muted">
              We have not found anything you share with these people yet.
            </p>
          )}
        </section>
        {drawing.hidden.length ? (
          <div className="grid justify-items-start gap-3">
            <Button
              type="button"
              variant="quiet"
              size="sm"
              className="border-solid max-sm:h-11"
              aria-expanded={showAll}
              onClick={() => setShowAll((now) => !now)}
            >
              {showAll ? "Show fewer" : `and ${drawing.hidden.length} more`}
            </Button>
            {showAll ? (
              <ConnectionPeopleList
                title={`Beyond the ${MOST_DRAWN} drawn`}
                people={drawing.hidden}
                chosen={chosenId}
                onChoose={setPicked}
              />
            ) : null}
          </div>
        ) : null}
        {alone.length ? (
          <ConnectionPeopleList
            title="Nothing in common found yet"
            people={alone}
            chosen={chosenId}
            onChoose={setPicked}
          />
        ) : null}
      </div>
      {chosen ? (
        <ConnectionSide
          goalId={goalId}
          chosen={chosen}
          person={people.find((p) => p.id === chosen.id)}
          path={path}
          finders={finders}
          common={inCommon(connections)}
        />
      ) : null}
    </div>
  );
}

function Body({ goalId }: { goalId: string }) {
  const state = useMeetConnections(goalId);
  const people = useMeetGoalPeople(goalId);
  if (state.status === "error" || people.status === "error") {
    const failed = state.status === "error" ? state : people;
    return (
      <ErrorBlock
        what="your connections"
        message={failed.status === "error" ? failed.message : undefined}
        onRetry={() => {
          state.reload();
          people.reload();
        }}
      />
    );
  }
  if (state.status === "loading" || people.status === "loading") return <Loading />;
  const { groups, paths, none } = state.data;
  if (!groups.some((g) => g.people.length) && !paths.length && !none.length) {
    return (
      <MeetEmpty
        icon="flow"
        title="Nobody to connect yet"
        action={<Button href="/contacts">See your people</Button>}
        preview={
          <div className="grid justify-items-center gap-4 py-2">
            <div className="flex w-full justify-between">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-10 w-10" />
            </div>
            <div className="flex w-2/3 justify-between">
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-7 w-24" />
            </div>
            <Skeleton className="h-14 w-14" />
            <Skeleton className="h-7 w-24" />
            <div className="flex w-2/3 justify-between">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-10 w-10" />
            </div>
          </div>
        }
      >
        When people are found, what you share with each of them is drawn here.
      </MeetEmpty>
    );
  }
  return <Drawing goalId={goalId} connections={state.data} people={uniquePeople(people.data)} />;
}

export function ConnectionsPage() {
  return (
    <Screen>
      <PageHeader
        title="How you are connected"
        icon="flow"
        oneLine
        info="Only real things: what you share, and pages that name two people together."
      />
      <MeetGate>{(goal) => <Body key={goal.id} goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
