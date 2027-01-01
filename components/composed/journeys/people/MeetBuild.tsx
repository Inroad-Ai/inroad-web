"use client";

import { useState, type ReactNode } from "react";

import { sectionId } from "@/components/composed/journeys/founder/launch/BuildRail";
import {
  all,
  Arriving,
  BuildSection,
  Waiting,
} from "@/components/composed/journeys/founder/launch/BuildSection";
import { Button } from "@/components/ui/Button";
import { ItemCard } from "@/components/ui/ItemCard";
import { StepRail } from "@/components/ui/StepRail";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { intentFrom, livePeople, type LivePerson } from "@/lib/data/meet-people-view";
import { searchParts, type MeetPartId } from "@/lib/data/meet-search-steps";
import { inOrder, sameOrder } from "@/lib/founder/live";
import type { Goal } from "@/lib/workspace/types";

import type { OpenPerson } from "./HomePerson";
import { LivePersonCard } from "./LivePersonCard";
import { SearchBand } from "./SearchBand";

const PEOPLE = 6;

const ICON: Record<MeetPartId, string> = {
  people: "users",
  reasons: "link",
  emails: "mail",
  pages: "globe",
  goal: "target",
};

/** What they told us first, which is the founder's product and here who they look for. */
const GOAL = "product";

// A reason, an address and a page are shown on the person they belong to.
const partId = (part: string) => sectionId(part === "goal" ? GOAL : "people");

const keyOf = (person: LivePerson) => person.name.trim().toLowerCase();

/** A search while it runs, built from the parts of a customer search: what it is doing on top,
 * the steps on the left, and the people on the right as they arrive. */
export function MeetBuild({
  goal,
  run,
  onOpen,
  onChange,
  footer,
}: {
  goal: Goal;
  /** Null while the first search is being started. */
  run: MeetPeopleRun | null;
  onOpen: OpenPerson;
  /** Changes who the search looks for. */
  onChange: () => void;
  footer?: ReactNode;
}) {
  const [onScreen, setOnScreen] = useState<string[]>([]);
  const people = inOrder(livePeople(run), onScreen, keyOf);
  // Remembered between reads, so people already on screen keep their places as new ones arrive.
  const order = people.map(keyOf);
  if (!sameOrder(order, onScreen)) setOnScreen(order);

  const count = people.length;
  const intent = intentFrom(goal.intent);
  const leaveOut = intent.leave_out?.join(", ");
  return (
    <div className="measured grid min-w-0 grid-cols-1 gap-6">
      <SearchBand goalId={goal.id} run={run} />
      {/* Not a grid until the steps are beside the results, or their row would end where they do
          and they could not stay put. */}
      <div className="min-w-0 split:grid split:grid-cols-[14.5rem_minmax(0,1fr)] split:gap-6">
        <StepRail
          label="What we are finding"
          idOf={partId}
          steps={searchParts(run).map((part) => ({ ...part, icon: ICON[part.id] }))}
        />
        <div className="grid min-w-0 grid-cols-1 gap-8 pt-3 split:pt-0">
          <BuildSection
            id="people"
            title={
              count
                ? `${count} ${count === 1 ? "person" : "people"} so far`
                : "People worth meeting"
            }
            sub={
              count
                ? "A few may drop out after the full check."
                : "They show here one by one, each with a reason."
            }
            href="/contacts"
            action={count ? all(count, "person", "people") : undefined}
          >
            {count ? (
              <Arriving>
                {people.slice(0, PEOPLE).map((person) => (
                  <LivePersonCard key={keyOf(person)} person={person} onOpen={onOpen} />
                ))}
              </Arriving>
            ) : (
              <Waiting />
            )}
          </BuildSection>
          <BuildSection id={GOAL} title="Who you look for">
            {/* The card fills its parent, which here is taller than the card by the title. */}
            <div>
              <ItemCard
                title={intent.who || goal.text}
                sub={intent.where?.join(", ")}
                footer={
                  <Button size="sm" variant="quiet" className="max-sm:h-11" onClick={onChange}>
                    Change who you look for
                  </Button>
                }
              >
                {intent.why ? <p className="mt-3 text-ink">{intent.why}</p> : null}
                {leaveOut ? <p className="mt-2 text-ink-muted">Left out: {leaveOut}</p> : null}
              </ItemCard>
            </div>
          </BuildSection>
          {footer}
        </div>
      </div>
    </div>
  );
}
