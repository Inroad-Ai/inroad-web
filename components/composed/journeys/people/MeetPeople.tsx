"use client";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMeetPeopleSearch } from "@/lib/data/meet-people";
import { useGoals } from "@/lib/workspace/goals";

import { MeetPersonCard } from "./MeetPersonCard";

function useMeetRun() {
  const { active } = useGoals();
  return useMeetPeopleSearch(active?.journey === "meet_people" ? active.id : undefined);
}

/** Everyone the newest search found for the meet people goal, best fit first. */
export function MeetPeopleList() {
  const state = useMeetRun();
  if (state.status === "loading") return <Skeleton className="h-32" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  const people = state.data?.people ?? [];
  if (!people.length) {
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
  return (
    <ul className="divide-y divide-line rounded-md border border-line">
      {people.map((person) => (
        <MeetPersonCard key={person.id} person={person} />
      ))}
    </ul>
  );
}

/** One person from the newest search, with every page that names them. */
export function MeetPersonDetail({ id }: { id: string }) {
  const state = useMeetRun();
  if (state.status === "loading") return <Skeleton className="h-32" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  const person = (state.data?.people ?? []).find((p) => p.id === id);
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
        They may be from an older search.
      </EmptyBlock>
    );
  }
  return (
    <ul className="rounded-md border border-line">
      <MeetPersonCard person={person} detail />
    </ul>
  );
}
