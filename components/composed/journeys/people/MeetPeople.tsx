"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePagination } from "@/hooks/usePagination";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import {
  NO_FILTERS,
  activeFilters,
  facetsOf,
  filterPeople,
  isInTouch,
  isNotRelevant,
  needsAccounts,
  shownNotes,
  sortPeople,
  uniquePeople,
  type MeetFilters,
  type MeetStatus,
} from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { GoalBar, SearchStatus } from "./MeetTop";
import { MeetPersonCard } from "./MeetPersonCard";
import { useMeetFrame } from "./useMeetFrame";
import { MeetToolbar } from "./MeetToolbar";
import { PreviewList } from "./PreviewList";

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
          <h2 className="font-display text-2xl text-ink">{title}</h2>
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
export function PeopleBrowser({ everyone, goalId }: { everyone: MeetPerson[]; goalId?: string }) {
  const asked = useSearchParams().get("status");
  const [filters, setFilters] = useState<MeetFilters>({
    ...NO_FILTERS,
    status: STATUSES.includes(asked as MeetStatus) ? (asked as MeetStatus) : "all",
  });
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
            activeFilters(filters) ? (
              <Button size="sm" variant="quiet" onClick={clear}>
                Clear filters
              </Button>
            ) : undefined
          }
        >
          These filters only narrow the people already found. To look for different people, change
          who or where in your search.
        </EmptyBlock>
      )}
    </div>
  );
}

const STATUSES: MeetStatus[] = ["to_contact", "in_touch", "not_relevant"];

function SearchNotes({ run }: { run: MeetPeopleRun }) {
  const notes = shownNotes(run);
  if (!notes.length) return null;
  return (
    <details className="rounded-md border border-line px-4 py-3 text-sm">
      <summary className="cursor-pointer text-ink-muted hover:text-ink">About this search</summary>
      <ul className="mt-3 grid gap-2 text-ink-muted" aria-label="Notes">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </details>
  );
}

/** Everyone the goal's searches found: the one place to browse, filter and work through them. */
export function MeetPeopleList() {
  const { active, goalsLoaded } = useGoals();
  if (!goalsLoaded) return <Skeleton className="h-64" />;
  if (!active || active.journey !== "meet_people") return null;
  return <PeopleScreen goal={active} />;
}

function PeopleScreen({ goal }: { goal: Goal }) {
  const frame = useMeetFrame(goal);
  if (frame.loading) return <Skeleton className="h-64" />;
  const count = frame.everyone.length;
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="font-display text-2xl text-ink">People</h1>
        <p className="text-sm text-ink-muted">
          {count ? `${count} found so far, each with the page that names them.` : "Nobody yet."}
        </p>
      </div>
      <GoalBar goal={goal} frame={frame} />
      <SearchStatus goal={goal} frame={frame} />
      {frame.preview.length ? (
        <Group title="Found so far" sub="Fit and emails are still being checked.">
          <PreviewList people={frame.preview} />
        </Group>
      ) : null}
      {count ? <PeopleBrowser everyone={frame.everyone} goalId={goal.id} /> : null}
      {needsAccounts(frame.run) ? (
        <Notice tone="neutral" boxed>
          Connect Hunter or Apollo on the{" "}
          <TextLink href="/integrations">Integrations page</TextLink> to find work emails.
        </Notice>
      ) : null}
      {frame.run && !frame.running ? <SearchNotes run={frame.run} /> : null}
    </div>
  );
}

/** One person from any of the goal's searches, with every page that names them. */
export function MeetPersonDetail({ id }: { id: string }) {
  const goalId = useMeetGoalId();
  const state = useMeetGoalPeople(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") {
    return (
      <ErrorBlock
        what="this person"
        message={state.message}
        onRetry={state.reload}
        back={{ href: "/contacts", label: "Back to people" }}
      />
    );
  }
  const person = uniquePeople(state.data).find((p) => p.id === id);
  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Back to people
          </Button>
        }
      >
        They may have been removed from this pipeline.
      </EmptyBlock>
    );
  }
  return (
    <div className="grid gap-4">
      <div>
        <Button href="/contacts" variant="ghost" size="xs">
          Back to people
        </Button>
      </div>
      <ul className="overflow-hidden rounded-md border border-line bg-surface">
        <MeetPersonCard person={person} goalId={goalId} detail />
      </ul>
    </div>
  );
}
