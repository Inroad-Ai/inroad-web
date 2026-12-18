"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePagination } from "@/hooks/usePagination";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import {
  NO_FILTERS,
  activeFilters,
  facetsOf,
  filterPeople,
  isInTouch,
  isNotRelevant,
  sortPeople,
  uniquePeople,
  type MeetFilters,
  type MeetStatus,
} from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";

import { MeetPersonCard } from "./MeetPersonCard";
import { MeetToolbar } from "./MeetToolbar";

const PAGE_SIZE = 10;

function useMeetGoalId(): string | undefined {
  const { active } = useGoals();
  return active?.journey === "meet_people" ? active.id : undefined;
}

export function PeopleList({ people, goalId }: { people: MeetPerson[]; goalId?: string }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
      {people.map((person) => (
        <MeetPersonCard key={person.id} person={person} goalId={goalId} />
      ))}
    </ul>
  );
}

export function Group({
  title,
  action,
  sub,
  children,
}: {
  title: string;
  action?: ReactNode;
  sub?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">{title}</h2>
          {sub ? <p className="mt-1 text-sm text-ink-muted">{sub}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function statusCounts(people: MeetPerson[]): Record<MeetStatus, number> {
  const open = people.filter((person) => !isNotRelevant(person));
  return {
    all: open.length,
    to_contact: open.filter((person) => !isInTouch(person)).length,
    in_touch: open.filter(isInTouch).length,
    not_relevant: people.length - open.length,
  };
}

/** Everyone the goal's searches found, as one list with filters made from what is
 * in it. A new search adds to it, it never replaces it. */
export function PeopleBrowser({
  everyone,
  goalId,
  onRefine,
}: {
  everyone: MeetPerson[];
  goalId?: string;
  onRefine?: () => void;
}) {
  const [filters, setFilters] = useState<MeetFilters>({ ...NO_FILTERS });
  const facets = useMemo(() => facetsOf(everyone), [everyone]);
  const counts = useMemo(() => statusCounts(everyone), [everyone]);
  const shown = useMemo(
    () => sortPeople(filterPeople(everyone, filters), filters.sort),
    [everyone, filters],
  );
  const pages = usePagination(shown, PAGE_SIZE);
  const clear = () => setFilters({ ...NO_FILTERS, sort: filters.sort });
  return (
    <div className="grid gap-5">
      <MeetToolbar
        filters={filters}
        onChange={setFilters}
        counts={counts}
        facets={facets}
        total={counts[filters.status]}
        shown={shown.length}
      />
      {shown.length ? (
        <>
          <PeopleList people={pages.pageItems} goalId={goalId} />
          <Pagination
            page={pages.page}
            pageCount={pages.pageCount}
            total={pages.total}
            pageSize={pages.pageSize}
            onChange={pages.setPage}
          />
        </>
      ) : (
        <EmptyBlock
          title={activeFilters(filters) ? "No one in this list matches" : "No one here yet"}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {activeFilters(filters) ? (
                <Button size="sm" variant="quiet" onClick={clear}>
                  Clear filters
                </Button>
              ) : null}
              {onRefine ? (
                <Button size="sm" variant="quiet" onClick={onRefine}>
                  Change who or where
                </Button>
              ) : null}
            </div>
          }
        >
          These filters only narrow the people already found. To look for different people, change
          who or where in your search.
        </EmptyBlock>
      )}
    </div>
  );
}

/** The old people list now lives on the home page. */
export function MeetPeopleList() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/overview");
  }, [router]);
  return <Skeleton className="h-64" />;
}

/** One person from any of the goal's searches, with every page that names them. */
export function MeetPersonDetail({ id }: { id: string }) {
  const goalId = useMeetGoalId();
  const state = useMeetGoalPeople(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  const person = uniquePeople(state.data).find((p) => p.id === id);
  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/overview" variant="quiet" size="sm">
            Back to people
          </Button>
        }
      >
        They may have been removed from this goal.
      </EmptyBlock>
    );
  }
  return (
    <div className="grid gap-4">
      <div>
        <Button href="/overview" variant="ghost" size="xs">
          Back to people
        </Button>
      </div>
      <ul className="overflow-hidden rounded-md border border-line bg-surface">
        <MeetPersonCard person={person} goalId={goalId} detail />
      </ul>
    </div>
  );
}
