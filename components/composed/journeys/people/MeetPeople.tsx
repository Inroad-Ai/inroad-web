"use client";

import { ListPage } from "@/components/composed/screen/ListPage";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { invalidate } from "@/lib/data/use-live";
import { needsAccounts, shownNotes } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { LivePeople } from "./LivePeople";
import { ListLoading, NobodyYet } from "./MeetListStates";
import { SearchStatus } from "./MeetTop";
import { PeopleBrowser, type PeoplePageParts } from "./PeopleBrowser";
import { useMeetFrame } from "./useMeetFrame";
import { LookingFor, useSearchControls } from "./useSearchControls";

function SearchNotes({ run }: { run: MeetPeopleRun }) {
  const notes = shownNotes(run);
  if (!notes.length) return null;
  return (
    <details className="rounded-card border border-line px-4 py-3 text-sm">
      <summary className="cursor-pointer text-ink-muted hover:text-ink">About this search</summary>
      <ul className="mt-3 grid grid-cols-1 gap-2 text-ink-muted" aria-label="Notes">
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
  if (!goalsLoaded) return <ListLoading />;
  if (!active || active.journey !== "meet_people") return null;
  return <PeopleScreen goal={active} />;
}

function PeopleScreen({ goal }: { goal: Goal }) {
  const frame = useMeetFrame(goal);
  const controls = useSearchControls(goal, frame);
  const count = frame.everyone.length;
  // A search that has its own words on screen needs no second empty box.
  const quiet = !frame.running && !frame.starting && frame.view !== "none";

  const page: PeoplePageParts = {
    title: "People",
    icon: "users",
    info: "People worth meeting, each with the reason, and how you could reach them.",
    actions: frame.loading ? null : controls.buttons,
    above: frame.loading ? null : (
      <>
        <LookingFor goal={goal} onChange={controls.change} />
        {controls.below}
        <SearchStatus goal={goal} frame={frame} />
        {frame.running || frame.starting ? (
          <LivePeople goalId={goal.id} run={frame.run} stoppable={false} />
        ) : null}
      </>
    ),
    below: frame.loading ? null : (
      <>
        {needsAccounts(frame.run) ? (
          <Notice tone="neutral" boxed>
            Connect Apollo or Hunter on the{" "}
            <TextLink href="/integrations">Integrations page</TextLink> to find work emails.
          </Notice>
        ) : null}
        {frame.run && !frame.running ? <SearchNotes run={frame.run} /> : null}
      </>
    ),
  };

  if (!frame.loading && !frame.peopleError && count) {
    return <PeopleBrowser everyone={frame.everyone} goalId={goal.id} run={frame.run} page={page} />;
  }
  return (
    <ListPage {...page}>
      {frame.loading ? (
        <ListLoading />
      ) : frame.peopleError ? (
        <ErrorBlock
          what="your people"
          message={frame.peopleError}
          onRetry={() => invalidate(`meet-people:${goal.id}`)}
        />
      ) : quiet ? (
        <NobodyYet onChange={controls.change} />
      ) : null}
    </ListPage>
  );
}
