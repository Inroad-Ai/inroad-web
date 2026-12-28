"use client";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { usePhone } from "@/hooks/useNarrow";
import {
  funnelOf,
  homeLead,
  homeLine,
  needsOf,
  newPeople,
  nextToWrite,
  weekRows,
  type Need,
} from "@/lib/data/meet-home";
import { livePeople } from "@/lib/data/meet-people-view";
import { useLiveReview } from "@/lib/data/review";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { invalidate } from "@/lib/data/use-live";
import { FEATURES } from "@/lib/features";
import { useCurrentUser } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { EmailRuleBlock } from "./EmailRuleBlock";
import { HomeAsk } from "./HomeAsk";
import { HomeFunnel } from "./HomeFunnel";
import { HomeLead } from "./HomeLead";
import { NeedsYourYes, NewPeople } from "./HomeLists";
import { ThisWeek, WorkingNow } from "./HomeSide";
import { LivePeople } from "./LivePeople";
import { NobodyYet, SkeletonRows } from "./MeetListStates";
import { SearchStatus } from "./MeetTop";
import { useMeetFrame } from "./useMeetFrame";
import { useSearchControls } from "./useSearchControls";

function Loading() {
  return (
    <div className="grid grid-cols-1 gap-4" role="status" aria-label="Loading your people">
      <Skeleton className="h-44 rounded-card" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-main-side">
        <SkeletonRows rows={4} />
        <Skeleton className="h-60 rounded-card" />
      </div>
    </div>
  );
}

function Home({ goal }: { goal: Goal }) {
  const { firstName } = useCurrentUser();
  const phone = usePhone();
  const frame = useMeetFrame(goal);
  const controls = useSearchControls(goal, frame);
  const drafts = useLiveReview().items;
  const finders = useEmailFinders();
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
    const answer = need.person.answer?.draft;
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
      <PageHeader title="Home" icon="home" actions={phone ? null : controls.find} />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl font-sans-semibold text-ink">
            {greeting}
            {firstName ? `, ${firstName}` : ""}
          </h2>
          {line ? (
            <p className="mt-1 flex items-center gap-2 text-ink-muted">
              {searching && !people.length ? <Spinner /> : null}
              {line}
            </p>
          ) : null}
        </div>
        {FEATURES.askInroad ? <HomeAsk /> : null}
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
          {people.length || searching ? (
            <HomeFunnel
              stages={funnelOf(people, frame.run, searching ? livePeople(frame.run).length : null)}
            />
          ) : null}
          <div className="grid grid-cols-1 min-w-0 items-start gap-4 lg:grid-cols-main-side">
            <div className="grid grid-cols-1 min-w-0 gap-4">
              {searching ? <LivePeople goalId={goal.id} run={frame.run} /> : null}
              {lead ? (
                <HomeLead
                  need={lead}
                  message={beside(lead)}
                  reach={
                    lead.kind === "found" ? (
                      <EmailRuleBlock person={lead.person} goalId={goal.id} finders={finders} />
                    ) : null
                  }
                />
              ) : null}
              {people.length ? (
                <div
                  className={`grid grid-cols-1 min-w-0 items-start gap-4 ${second.people.length ? "md:grid-cols-2" : ""}`}
                >
                  <NeedsYourYes needs={needs} />
                  <NewPeople title={second.title} people={second.people} />
                  {/* On a phone it follows the people found so far, not the greeting. */}
                  {phone ? controls.find : null}
                </div>
              ) : searching || frame.peopleError || frame.view === "none" ? null : (
                <NobodyYet onChange={controls.change} />
              )}
              {phone && !people.length ? controls.find : null}
            </div>
            <div className="grid grid-cols-1 min-w-0 gap-4">
              {people.length ? <ThisWeek rows={weekRows(people)} /> : null}
              {searching ? <WorkingNow goalId={goal.id} run={frame.run} /> : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** The meet people home: what needs her, how far the search has come, and the week. */
export function MeetHome({ goal }: { goal: Goal | undefined }) {
  return goal ? <Home goal={goal} /> : null;
}
