"use client";

import type { ReactNode } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";
import { invalidate } from "@/lib/data/use-live";
import { needsAccounts, shownNotes } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { ListLoading, NobodyYet } from "./MeetListStates";
import { MeetPeopleTable } from "./MeetPeopleTable";
import { SearchStatus } from "./MeetTop";
import { PeopleBrowser } from "./PeopleBrowser";
import { PreviewList } from "./PreviewList";
import { useMeetFrame } from "./useMeetFrame";
import { LookingFor, useSearchControls } from "./useSearchControls";

export function PeopleList({ people, goalId }: { people: MeetPerson[]; goalId?: string }) {
  return <MeetPeopleTable people={people} goalId={goalId} />;
}

function Found({ children }: { children: ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-sans-semibold text-ink">Found so far</h2>
      <p className="mt-1 text-sm text-ink-muted">Fit and emails are still being checked.</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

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

  return (
    <div className="grid grid-cols-1 min-w-0 gap-4">
      <PageHeader
        title="People"
        icon="users"
        info="People worth meeting, each with the reason, and how you could reach them."
        actions={frame.loading ? null : controls.buttons}
      />
      {frame.loading ? (
        <ListLoading />
      ) : (
        <>
          <LookingFor goal={goal} />
          {controls.below}
          <SearchStatus goal={goal} frame={frame} />
          {frame.preview.length ? (
            <Found>
              <PreviewList people={frame.preview} />
            </Found>
          ) : null}
          {frame.peopleError ? (
            <ErrorBlock
              what="your people"
              message={frame.peopleError}
              onRetry={() => invalidate(`meet-people:${goal.id}`)}
            />
          ) : count ? (
            <PeopleBrowser everyone={frame.everyone} goalId={goal.id} run={frame.run} />
          ) : quiet ? (
            <NobodyYet onChange={controls.change} />
          ) : null}
          {needsAccounts(frame.run) ? (
            <Notice tone="neutral" boxed>
              Connect Apollo or Hunter on the{" "}
              <TextLink href="/integrations">Integrations page</TextLink> to find work emails.
            </Notice>
          ) : null}
          {frame.run && !frame.running ? <SearchNotes run={frame.run} /> : null}
        </>
      )}
    </div>
  );
}
