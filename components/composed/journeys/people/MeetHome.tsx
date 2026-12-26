"use client";

import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { greetingFor } from "@/components/composed/dashboard/today/today-greeting";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { inTouchPeople, nextUp } from "@/lib/data/meet-people-view";
import { useCurrentUser } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

import { PeopleList } from "./MeetPeople";
import { GoalBar, SearchStatus } from "./MeetTop";
import { PreviewList } from "./PreviewList";
import { useMeetFrame } from "./useMeetFrame";

function Home({ goal }: { goal: Goal }) {
  const { firstName } = useCurrentUser();
  const frame = useMeetFrame(goal);
  if (frame.loading) return <Skeleton className="h-48" />;

  const next = nextUp(frame.everyone);
  const waiting = inTouchPeople(frame.everyone);
  const total = frame.everyone.length;
  return (
    <div className="grid gap-6">
      <PageHeader title="Home" icon="home" />
      <div>
        <h1 className="text-xl font-sans-semibold text-ink">
          {greetingFor(new Date())}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">People worth meeting.</p>
      </div>
      <GoalBar goal={goal} frame={frame} />
      <SearchStatus goal={goal} frame={frame} />
      <NeedsYou />

      {frame.arriving.length || frame.preview.length ? (
        <Panel title="Found so far">
          <div className="grid gap-3">
            {frame.arriving.length ? <PeopleList people={frame.arriving} goalId={goal.id} /> : null}
            {frame.preview.length ? <PreviewList people={frame.preview} /> : null}
          </div>
        </Panel>
      ) : null}

      {next.length ? (
        <Panel
          title="Write to these first"
          action={
            total > next.length ? (
              <Button href="/contacts" variant="quiet" size="sm">
                All {total} people
              </Button>
            ) : undefined
          }
        >
          <PeopleList people={next} goalId={goal.id} />
        </Panel>
      ) : null}

      {waiting.length ? (
        <Panel
          title="Waiting for a reply"
          action={
            waiting.length > 3 ? (
              <Button href="/contacts?status=in_touch" variant="quiet" size="sm">
                All {waiting.length}
              </Button>
            ) : undefined
          }
        >
          <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
            {waiting.slice(0, 3).map((person) => (
              <li key={person.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <Avatar name={person.name} />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/contacts/${person.id}`}
                    className="text-sm font-sans-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {person.name}
                  </Link>
                  <p className="truncate text-sm text-ink-muted">
                    {[person.title, person.org].filter(Boolean).join(" at ")}
                  </p>
                </div>
                <Badge tone="teal">{person.stage === "replied" ? "Replied" : "Contacted"}</Badge>
                <Button href={`/messages/new?person=${person.id}`} size="xs" variant="quiet">
                  Open conversation
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      {total > 0 && !next.length && !waiting.length ? (
        <p className="text-sm text-ink-muted">
          Everyone found is written to or set aside. Find more people, or refine the search.
        </p>
      ) : null}

      {total > 0 && !next.length ? (
        <p className="text-sm">
          <Link href="/contacts" className="text-ink underline underline-offset-4">
            See all {total} {total === 1 ? "person" : "people"}
          </Link>
        </p>
      ) : null}
    </div>
  );
}

/** The meet people home: the search on top, then only what needs the person next. */
export function MeetHome({ goal }: { goal: Goal | undefined }) {
  return goal ? <Home goal={goal} /> : null;
}
