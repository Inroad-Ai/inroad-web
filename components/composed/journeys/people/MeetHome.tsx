"use client";

import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLiveReview } from "@/lib/data/review";
import { inTouchPeople, nextUp } from "@/lib/data/meet-people-view";
import type { Goal } from "@/lib/workspace/types";

import { PeopleList } from "./MeetPeople";
import { GoalBar, SearchStatus } from "./MeetTop";
import { PreviewList } from "./PreviewList";
import { useMeetFrame } from "./useMeetFrame";

function Section({
  title,
  sub,
  action,
  children,
}: {
  title: string;
  sub?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-ink">{title}</h2>
          {sub ? <p className="text-sm text-ink-muted">{sub}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Drafts written and waiting to be read. Nothing is sent until the person sends it. */
function WaitingInReview() {
  const review = useLiveReview();
  const count = review.items.length;
  if (!review.live || count === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line-strong px-4 py-3">
      <p className="text-sm text-ink">
        <span className="font-sans-semibold">
          {count === 1 ? "1 message waits" : `${count} messages wait`}
        </span>{" "}
        for you to read. Nothing is sent until you send it.
      </p>
      <Button href="/messages/review" size="sm">
        Read them
      </Button>
    </div>
  );
}

function Home({ goal }: { goal: Goal }) {
  const frame = useMeetFrame(goal);
  if (frame.loading) return <Skeleton className="h-48" />;

  const next = nextUp(frame.everyone);
  const waiting = inTouchPeople(frame.everyone);
  const total = frame.everyone.length;
  return (
    <div className="grid gap-6">
      <h1 className="sr-only">People worth meeting</h1>
      <GoalBar goal={goal} frame={frame} />
      <SearchStatus goal={goal} frame={frame} />
      <WaitingInReview />

      {frame.arriving.length || frame.preview.length ? (
        <Section title="Found so far" sub="Fit and emails are still being checked.">
          <div className="grid gap-3">
            {frame.arriving.length ? <PeopleList people={frame.arriving} goalId={goal.id} /> : null}
            {frame.preview.length ? <PreviewList people={frame.preview} /> : null}
          </div>
        </Section>
      ) : null}

      {next.length ? (
        <Section
          title="Write to these first"
          sub="Your strongest matches you have not written to."
          action={
            total > next.length ? (
              <Button href="/contacts" variant="quiet" size="sm">
                All {total} people
              </Button>
            ) : undefined
          }
        >
          <PeopleList people={next} goalId={goal.id} />
        </Section>
      ) : null}

      {waiting.length ? (
        <Section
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
        </Section>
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
