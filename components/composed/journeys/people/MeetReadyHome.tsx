"use client";

import type { ReactNode } from "react";

import { CONNECTIONS_HREF } from "@/components/composed/journeys/founder/live/ReachTo";
import { GreyNote } from "@/components/composed/live-search/GreyNote";
import { HomeTemplate } from "@/components/composed/screen/HomeTemplate";
import { Button } from "@/components/ui/Button";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { needsOf } from "@/lib/data/meet-home";
import { isNotRelevant, sortPeople } from "@/lib/data/meet-people-view";
import { useMailbox } from "@/lib/data/sending";
import { openLabel } from "@/lib/open-label";
import type { Goal } from "@/lib/workspace/types";

import { NeedsYourYes } from "./HomeLists";
import type { OpenPerson } from "./HomePerson";
import { MeetBuild } from "./MeetBuild";
import { SearchStatus } from "./MeetTop";
import type { MeetFrame } from "./useMeetFrame";
import type { useSearchControls } from "./useSearchControls";

/** Meet people's Home from the end of a search until somebody is written to: who was found,
 * the best one first. */
export function MeetReadyHome({
  goal,
  frame,
  title,
  controls,
  onOpen,
  children,
}: {
  goal: Goal;
  frame: MeetFrame;
  title: string;
  controls: ReturnType<typeof useSearchControls>;
  onOpen: OpenPerson;
  /** The side panel a person opens in. */
  children: ReactNode;
}) {
  const mailbox = useMailbox();
  const people: MeetPerson[] = sortPeople(
    frame.everyone.filter((person) => !isNotRelevant(person)),
    "fit",
  );
  const [best] = people;
  const needs = needsOf(people);
  return (
    <HomeTemplate
      title={title}
      sub={
        people.length === 1
          ? "1 person is worth meeting."
          : `${people.length} people are worth meeting. The best one is first.`
      }
      action={
        <>
          {controls.find}
          <Button onClick={() => onOpen(best.id)}>{openLabel(best.name, "the best person")}</Button>
        </>
      }
      top={
        <>
          {controls.below}
          <SearchStatus goal={goal} frame={frame} />
          {needs.length ? <NeedsYourYes needs={needs} onOpen={onOpen} /> : null}
        </>
      }
      bottom={
        mailbox.known && !mailbox.connected ? (
          <GreyNote href={CONNECTIONS_HREF} action="Open connections">
            Connect your email to find people you already know.
          </GreyNote>
        ) : null
      }
    >
      <MeetBuild
        goal={goal}
        run={frame.run}
        saved={people}
        onOpen={onOpen}
        onChange={controls.change}
      />
      {children}
    </HomeTemplate>
  );
}
