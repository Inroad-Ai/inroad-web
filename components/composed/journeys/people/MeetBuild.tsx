"use client";

import { useState, type ReactNode } from "react";

import { NoAddresses } from "@/components/composed/live-search/GreyNote";
import { LEAVE, LiveLayout } from "@/components/composed/live-search/LiveLayout";
import {
  all,
  Arriving,
  FULL_CARDS,
  ResultSection,
} from "@/components/composed/live-search/ResultSection";
import { SmallSection } from "@/components/composed/live-search/SmallSection";
import { ToldSection } from "@/components/composed/live-search/ToldSection";
import { Avatar } from "@/components/ui/Avatar";
import type { RailStep } from "@/components/ui/StepRail";
import type { MeetPeopleRun, MeetPerson } from "@/lib/api-client/meet-people";
import { usableEmail } from "@/lib/data/email-rule";
import { fromLive, fromSaved, sitesNaming, type FoundPerson } from "@/lib/data/meet-found";
import { intentFrom, livePeople } from "@/lib/data/meet-people-view";
import { foundParts, searchParts, type MeetPartId } from "@/lib/data/meet-search-steps";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { counted } from "@/lib/explore/lists";
import { inOrder, sameOrder } from "@/lib/founder/live";
import type { Goal } from "@/lib/workspace/types";

import type { OpenPerson } from "./HomePerson";
import { PersonFound } from "./PersonFound";
import { SearchBand } from "./SearchBand";

const ICON: Record<MeetPartId, string> = { people: "users", emails: "mail", pages: "globe" };

const TOLD: RailStep = {
  id: "goal",
  label: "Who you look for",
  icon: "target",
  state: "done",
  count: null,
};

function PeopleFound({
  people,
  searching,
  onOpen,
}: {
  people: FoundPerson[];
  searching: boolean;
  onOpen: OpenPerson;
}) {
  const count = people.length;
  const title = counted(count, "person", "people");
  return (
    <ResultSection
      id="people"
      title={count ? `${title}${searching ? " so far" : ", best first"}` : "People"}
      sub={
        searching
          ? "In the order we find them. The best one goes first at the end."
          : "Each one has a reason to meet you."
      }
      href="/contacts"
      action={count > (searching ? FULL_CARDS : 0) ? all(count, "person", "people") : undefined}
    >
      <Arriving places={searching ? FULL_CARDS : 0}>
        {people.slice(0, FULL_CARDS).map((person) => (
          <PersonFound key={person.key} person={person} onOpen={onOpen} />
        ))}
      </Arriving>
    </ResultSection>
  );
}

/** The people of a goal, in the page every pipeline uses: what the search is doing on top, the
 * steps on the left, and who was found on the right, as they arrive or best first. */
export function MeetBuild({
  goal,
  run,
  saved,
  onOpen,
  onChange,
  footer,
}: {
  goal: Goal;
  /** Null while the first search is being started. */
  run: MeetPeopleRun | null;
  /** Everyone found, best first, once the search has ended. Left out while it runs. */
  saved?: MeetPerson[];
  onOpen: OpenPerson;
  /** Changes who the search looks for. */
  onChange: () => void;
  footer?: ReactNode;
}) {
  const finders = useEmailFinders();
  const [onScreen, setOnScreen] = useState<string[]>([]);
  const arriving = inOrder(livePeople(run).map(fromLive), onScreen, (person) => person.key);
  // Remembered between reads, so people already on screen keep their places as new ones arrive.
  const order = arriving.map((person) => person.key);
  if (!saved && !sameOrder(order, onScreen)) setOnScreen(order);

  const searching = !saved;
  const people = saved ? saved.map(fromSaved) : arriving;
  const parts = saved ? foundParts(run, saved) : searchParts(run);
  const steps = parts.map((part): RailStep => ({ ...part, icon: ICON[part.id] }));
  const step = (id: MeetPartId) => steps.find((each) => each.id === id) as RailStep;

  const addressed = (saved ?? []).filter(usableEmail);
  const sites = sitesNaming(
    saved
      ? saved.map((person) => (person.sources ?? []).map((source) => source.url))
      : arriving.map((person) => (person.source ? [person.source] : [])),
  );
  const read = step("pages").count;
  const intent = intentFrom(goal.intent);
  const leaveOut = intent.leave_out?.length ? `Not ${intent.leave_out.join(", ")}` : null;
  return (
    <LiveLayout
      band={
        searching ? <SearchBand variant="band" goalId={goal.id} run={run} tagline={LEAVE} /> : null
      }
      steps={steps}
      told={TOLD}
      searching={searching}
    >
      <PeopleFound people={people} searching={searching} onOpen={onOpen} />
      <SmallSection
        step={step("emails")}
        searching={searching}
        title={
          addressed.length
            ? counted(addressed.length, "email address", "email addresses")
            : undefined
        }
        items={addressed.map((person) => ({
          key: person.id,
          lead: <Avatar name={person.name} size="row" />,
          name: person.name,
          line: usableEmail(person),
          onOpen: () => onOpen(person.id),
        }))}
        words={["address", "addresses"]}
        href="/contacts"
        empty={<NoAddresses finders={finders} page="Each person's page" />}
      />
      <SmallSection
        step={step("pages")}
        searching={searching}
        title={read ? `${counted(read, "page", "pages")} read` : undefined}
        items={sites.map((site) => ({
          key: site.host,
          icon: "globe",
          name: site.host,
          line: searching
            ? `Names ${counted(site.people, "person", "people")} so far`
            : `Names ${site.people} of your people`,
          href: site.url,
          external: true,
        }))}
        words={["website", "websites"]}
        empty="No page is saved for these people."
      />
      <ToldSection
        id={TOLD.id}
        title={TOLD.label}
        name={intent.who || goal.text}
        line={[intent.where?.length ? `In ${intent.where.join(", ")}` : null, intent.why, leaveOut]
          .filter(Boolean)
          .join(" · ")}
        change="Change who you look for"
        onChange={onChange}
      />
      {footer}
    </LiveLayout>
  );
}
