"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import type { MeetGoalPeople, MeetPerson, MeetSearchGroup } from "@/lib/api-client/meet-people";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import { allGoalPeople, groupTitle } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";

import { MeetPersonCard } from "./MeetPersonCard";

function useMeetGoalId(): string | undefined {
  const { active } = useGoals();
  return active?.journey === "meet_people" ? active.id : undefined;
}

function PeopleList({ people }: { people: MeetPerson[] }) {
  return (
    <ul className="mt-3 divide-y divide-line rounded-md border border-line">
      {people.map((person) => (
        <MeetPersonCard key={person.id} person={person} />
      ))}
    </ul>
  );
}

function Group({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** People a running search found so far, before fit and emails. */
export function FoundSoFar({ people, note }: { people: MeetPerson[]; note: string }) {
  if (!people.length) return null;
  return (
    <Group title="Found so far">
      <p className="mt-1 text-sm text-ink-muted">{note}</p>
      <PeopleList people={people} />
    </Group>
  );
}

/** Earlier searches, each closed until opened. */
export function EarlierSearches({ groups }: { groups: MeetSearchGroup[] }) {
  if (!groups.length) return null;
  return (
    <Group title="Earlier searches">
      <div className="mt-3 grid gap-2">
        {groups.map((group, i) => (
          <details
            key={group.run_ids?.[0] ?? `earlier-${i}`}
            className="rounded-md border border-line"
          >
            <summary className="cursor-pointer px-4 py-3 text-sm text-ink">
              {groupTitle(group)} ({(group.people ?? []).length})
            </summary>
            <ul className="divide-y divide-line border-t border-line">
              {(group.people ?? []).map((person) => (
                <MeetPersonCard key={person.id} person={person} />
              ))}
            </ul>
          </details>
        ))}
      </div>
    </Group>
  );
}

/** The goal's people: in progress first, then the newest search, then earlier
 * searches. `limit` keeps the home page to its best few; `current` stands in
 * for the newest search while it still runs. */
export function GroupedPeople({
  people,
  limit,
  current,
  runningId,
}: {
  people: MeetGoalPeople;
  limit?: number;
  current?: ReactNode;
  runningId?: string;
}) {
  const inProgress = people.in_progress ?? [];
  const newest = people.current;
  const earlier = [...(people.earlier ?? [])];
  // While a search runs, the last finished one is an earlier search.
  if (runningId && newest && !newest.run_ids?.includes(runningId) && newest.people?.length) {
    earlier.unshift(newest);
  }
  const newestPeople = runningId ? [] : (newest?.people ?? []);
  const shown = limit ? newestPeople.slice(0, limit) : newestPeople;
  const total = people.total ?? 0;
  const seeAll =
    limit && total > shown.length ? (
      <Button href="/contacts" variant="quiet" size="sm">
        See all {total}
      </Button>
    ) : undefined;
  return (
    <div className="grid gap-5">
      {inProgress.length ? (
        <Group title="In progress">
          <PeopleList people={limit ? inProgress.slice(0, limit) : inProgress} />
        </Group>
      ) : null}
      {current}
      {shown.length ? (
        <Group title="Your best matches" action={seeAll}>
          <PeopleList people={shown} />
        </Group>
      ) : seeAll ? (
        <div>{seeAll}</div>
      ) : null}
      <EarlierSearches groups={earlier} />
    </div>
  );
}

/** Everyone the goal's searches found, grouped by search. */
export function MeetPeopleList() {
  const state = useMeetGoalPeople(useMeetGoalId());
  if (state.status === "loading") return <Skeleton className="h-32" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  if (!state.data.total) {
    return (
      <EmptyBlock
        title="No people yet"
        action={
          <Button href="/overview" size="sm">
            Find people
          </Button>
        }
      >
        Start a search on your home page. Each person comes with the page that names them.
      </EmptyBlock>
    );
  }
  return <GroupedPeople people={state.data} />;
}

/** One person from any of the goal's searches, with every page that names them. */
export function MeetPersonDetail({ id }: { id: string }) {
  const state = useMeetGoalPeople(useMeetGoalId());
  if (state.status === "loading") return <Skeleton className="h-32" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  const person = allGoalPeople(state.data).find((p) => p.id === id);
  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        They may have been removed from this goal.
      </EmptyBlock>
    );
  }
  return (
    <ul className="rounded-md border border-line">
      <MeetPersonCard person={person} detail />
    </ul>
  );
}
