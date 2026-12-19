"use client";

import { useMemo } from "react";

import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";
import { useFirstSearch, useMeetGoalPeople, useMeetPeopleSearch } from "@/lib/data/meet-people";
import {
  foundSoFar,
  isRunning,
  uniquePeople,
  viewOf,
  type MeetView,
} from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

export interface MeetFrame {
  loading: boolean;
  error: string | null;
  run: MeetPeopleRun | null;
  view: MeetView;
  running: boolean;
  /** Everyone any search of the goal found, once each. */
  everyone: MeetPerson[];
  /** People a running search has named, before they are scored. */
  arriving: MeetPerson[];
  /** The first search is being started for a goal that never had one. */
  starting: boolean;
  startError: string | null;
}

/** The goal's search and people, read once for the page that shows them. */
export function useMeetFrame(goal: Goal): MeetFrame {
  const search = useMeetPeopleSearch(goal.id);
  const people = useMeetGoalPeople(goal.id);

  const neverSearched =
    search.status === "ready" &&
    search.data === null &&
    people.status === "ready" &&
    people.data.total === 0;
  const first = useFirstSearch(goal.id, neverSearched);

  const everyone = useMemo(
    () => (people.status === "ready" ? uniquePeople(people.data) : []),
    [people],
  );

  const run = search.status === "ready" ? search.data : null;
  const known = new Set(everyone.map((person) => person.id));
  const view = viewOf(run);
  return {
    loading: search.status === "loading",
    error: search.status === "error" ? search.message : null,
    run,
    view,
    running: isRunning(run),
    everyone,
    arriving: foundSoFar(run).filter((person) => !known.has(person.id)),
    starting: view === "none" && first.starting,
    startError: first.error,
  };
}
