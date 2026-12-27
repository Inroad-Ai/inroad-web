"use client";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Panel } from "@/components/ui/Panel";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import {
  answerOf,
  funnelOf,
  homeLead,
  homeLine,
  needsOf,
  newPeople,
  nextToWrite,
  weekRows,
  type Need,
} from "@/lib/data/meet-home";
import { useLiveReview } from "@/lib/data/review";
import { invalidate } from "@/lib/data/use-live";
import { FEATURES } from "@/lib/features";
import { useCurrentUser } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { HomeAsk } from "./HomeAsk";
import { HomeFunnel } from "./HomeFunnel";
import { HomeLead } from "./HomeLead";
import { NeedsYourYes, NewPeople } from "./HomeLists";
import { ThisWeek, WorkingNow } from "./HomeSide";
import { NobodyYet } from "./MeetListStates";
import { PeopleList } from "./MeetPeople";
import { SearchStatus } from "./MeetTop";
import { PreviewList } from "./PreviewList";
import { useMeetFrame } from "./useMeetFrame";
import { useSearchControls } from "./useSearchControls";

function Loading() {
  return (
    <div className="grid grid-cols-1 gap-4">
      <p role="status" className="flex items-center gap-2 text-sm text-ink-muted">
        <Spinner />
        Reading your people and messages
      </p>
      <Skeleton className="h-44 rounded-card" />
      <Skeleton className="h-60 rounded-card" />
      <Skeleton className="h-40 rounded-card" />
    </div>
  );
}

function Home({ goal }: { goal: Goal }) {
  const { firstName } = useCurrentUser();
  const frame = useMeetFrame(goal);
  const controls = useSearchControls(goal, frame, "quiet");
  const drafts = useLiveReview().items;
  const people = frame.everyone;
  const searching = frame.running || frame.starting;
  const lead = homeLead(people);
  const needs = needsOf(people).filter((need) => need.person.id !== lead?.person.id);

  const fresh = newPeople(people);
  const shown = [lead, ...needs.slice(0, 3)].flatMap((need) => (need ? [need.person.id] : []));
  const second = fresh.length
    ? { title: "New since the last search", people: fresh }
    : { title: "Next to write to", people: nextToWrite(people, shown) };

  // The saved reply to their answer, or the written message, beside the large card.
  const beside = (need: Need) => {
    const answer = answerOf(need.person)?.draft;
    if (need.kind === "answered") {
      return answer ? { note: "Your answer, saved", text: answer } : null;
    }
    const draft = drafts.find((d) => d.person_id === need.person.id);
    return draft ? { note: "The message is written", text: draft.body } : null;
  };

  const greeting = people.length ? greetingFor(new Date()) : "Welcome";
  const line = frame.loading
    ? ""
    : people.length
      ? homeLine(people)
      : searching
        ? "We are looking for your first people."
        : "Nobody to show yet.";

  return (
    <div className="grid grid-cols-1 min-w-0 gap-4">
      <PageHeader title="Home" icon="home" actions={controls.find} />
      <div>
        <h2 className="text-2xl font-sans-semibold text-ink">
          {greeting}
          {firstName ? `, ${firstName}` : ""}
        </h2>
        {line ? <p className="mt-1 text-ink-muted">{line}</p> : null}
      </div>
      {frame.loading ? (
        <Loading />
      ) : (
        <>
          {controls.below}
          {searching ? null : <SearchStatus goal={goal} frame={frame} />}
          {frame.peopleError ? (
            <ErrorBlock
              what="your people"
              message={frame.peopleError}
              onRetry={() => invalidate(`meet-people:${goal.id}`)}
            />
          ) : null}
          {people.length ? <HomeFunnel stages={funnelOf(people, frame.run)} /> : null}
          <div className="grid grid-cols-1 min-w-0 items-start gap-4 lg:grid-cols-main-side">
            <div className="grid grid-cols-1 min-w-0 gap-4">
              {lead ? <HomeLead need={lead} message={beside(lead)} /> : null}
              {frame.arriving.length || frame.preview.length ? (
                <Panel title="Found so far">
                  <div className="grid grid-cols-1 gap-3">
                    {frame.arriving.length ? (
                      <PeopleList people={frame.arriving} goalId={goal.id} />
                    ) : null}
                    {frame.preview.length ? <PreviewList people={frame.preview} /> : null}
                  </div>
                </Panel>
              ) : null}
              {people.length ? (
                <div
                  className={`grid grid-cols-1 min-w-0 items-start gap-4 ${second.people.length ? "md:grid-cols-2" : ""}`}
                >
                  <NeedsYourYes needs={needs} />
                  <NewPeople title={second.title} people={second.people} />
                </div>
              ) : searching || frame.peopleError || frame.view === "none" ? null : (
                <NobodyYet onChange={controls.change} />
              )}
            </div>
            <div className="grid grid-cols-1 min-w-0 gap-4">
              {people.length ? <ThisWeek rows={weekRows(people)} /> : null}
              {searching ? <WorkingNow goalId={goal.id} run={frame.run} /> : null}
            </div>
          </div>
          {FEATURES.askInroad ? <HomeAsk /> : null}
        </>
      )}
    </div>
  );
}

/** The meet people home: what needs her, how far the search has come, and the week. */
export function MeetHome({ goal }: { goal: Goal | undefined }) {
  return goal ? <Home goal={goal} /> : null;
}
