"use client";

import { useState } from "react";

import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Skeleton } from "@/components/ui/Skeleton";
import { usePhone } from "@/hooks/useNarrow";
import {
  funnelOf,
  homeLead,
  homeLine,
  isFirstDay,
  needsOf,
  newPeople,
  nextToWrite,
  weekRows,
  type Need,
} from "@/lib/data/meet-home";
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
import { HomePersonPanel } from "./HomePerson";
import { ThisWeek } from "./HomeSide";
import { MeetBuild } from "./MeetBuild";
import { NobodyYet } from "./MeetListStates";
import { MeetReadyHome } from "./MeetReadyHome";
import { SearchStatus } from "./MeetTop";
import { useMeetFrame } from "./useMeetFrame";
import { useSearchControls } from "./useSearchControls";

function Home({ goal }: { goal: Goal }) {
  const { firstName } = useCurrentUser();
  const phone = usePhone();
  const frame = useMeetFrame(goal);
  const firstDay = !frame.running && !frame.starting && isFirstDay(frame.everyone);
  const controls = useSearchControls(goal, frame, "quiet", firstDay ? "md" : "sm");
  const [open, setOpen] = useState<string | null>(null);
  const drafts = useLiveReview().items;
  const finders = useEmailFinders();
  const people = frame.everyone;
  const searching = frame.running || frame.starting;
  const lead = homeLead(people);
  const needsAll = needsOf(people);
  const needs = needsAll.filter((need) => need.person.id !== lead?.person.id);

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

  // "Welcome" is for a goal known to have nobody, not for one that is loading or did not load.
  const known = !frame.loading && !frame.peopleError;
  const greeting = people.length || !known ? greetingFor(new Date()) : "Welcome";
  const line = people.length ? homeLine(people) : known ? "Nobody to show yet." : null;

  const title = firstName ? `${greeting}, ${firstName}` : greeting;
  if (frame.loading) {
    return (
      <HomeTemplate title={title} sub={<Skeleton className="h-4 w-64" />}>
        <Skeleton className="h-28 rounded-card" />
        <PageSkeleton label="Loading your people" />
      </HomeTemplate>
    );
  }

  const unread = frame.peopleError ? (
    <ErrorBlock
      what="your people"
      message={frame.peopleError}
      onRetry={() => invalidate(`meet-people:${goal.id}`)}
    />
  ) : null;
  const panel = <HomePersonPanel id={open} goalId={goal.id} onClose={() => setOpen(null)} />;
  if (searching) {
    return (
      <HomeTemplate
        title={title}
        sub="We are finding people to meet. They show here as they arrive, about 1 to 2 minutes in all."
        top={
          <>
            {controls.below}
            {unread}
          </>
        }
      >
        <MeetBuild
          goal={goal}
          run={frame.run}
          onOpen={setOpen}
          onChange={controls.change}
          // An answer that waits must not go out of sight while more people are found.
          footer={needsAll.length ? <NeedsYourYes needs={needsAll} onOpen={setOpen} /> : null}
        />
        {panel}
      </HomeTemplate>
    );
  }

  if (firstDay && !unread) {
    return (
      <MeetReadyHome
        goal={goal}
        frame={frame}
        title={`Your people are ready${firstName ? `, ${firstName}` : ""}`}
        controls={controls}
        onOpen={setOpen}
      >
        {panel}
      </MeetReadyHome>
    );
  }

  return (
    <HomeTemplate
      title={title}
      sub={line}
      headerActions={phone ? null : controls.find}
      top={
        <>
          {controls.below}
          <SearchStatus goal={goal} frame={frame} />
          {unread}
          {people.length ? <HomeFunnel stages={funnelOf(people, frame.run)} /> : null}
        </>
      }
      aside={people.length ? <ThisWeek rows={weekRows(people)} /> : null}
      bottom={FEATURES.askInroad ? <HomeAsk /> : null}
    >
      {lead ? (
        <HomeLead
          need={lead}
          message={beside(lead)}
          onOpen={setOpen}
          reach={
            lead.kind === "found" ? (
              <EmailRuleBlock person={lead.person} goalId={goal.id} finders={finders} />
            ) : null
          }
        />
      ) : null}
      {people.length ? (
        <div
          className={`grid grid-cols-1 min-w-0 items-start gap-4 ${second.people.length ? "xl:grid-cols-2" : ""}`}
        >
          <NeedsYourYes needs={needs} onOpen={setOpen} />
          <NewPeople title={second.title} people={second.people} onOpen={setOpen} />
          {/* On a phone it follows the people found so far, not the greeting. */}
          {phone ? controls.find : null}
        </div>
      ) : frame.peopleError || frame.view === "none" ? null : (
        <NobodyYet onChange={controls.change} />
      )}
      {phone && !people.length ? controls.find : null}
      {panel}
    </HomeTemplate>
  );
}

/** The meet people home: what needs her, how far the search has come, and the week. */
export function MeetHome({ goal }: { goal: Goal | undefined }) {
  return goal ? <Home goal={goal} /> : null;
}
