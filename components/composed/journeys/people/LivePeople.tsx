"use client";

import { motion, useReducedMotion } from "framer-motion";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { hostOf, livePeople, type LivePerson } from "@/lib/data/meet-people-view";

import { PersonLink, type OpenPerson } from "./HomePerson";
import { StopSearch } from "./StopSearch";

const WAITING_ROWS = 3;

function WaitingRow() {
  return (
    <li aria-hidden className="flex min-h-14 items-center gap-3 px-4 py-3">
      <Skeleton className="h-8 w-8 shrink-0" />
      <Skeleton className="h-3.5 w-32 shrink-0" />
      <Skeleton className="h-3.5 flex-1" />
      <Skeleton className="h-6 w-20 shrink-0 max-sm:hidden" />
    </li>
  );
}

function Row({ person, onOpen }: { person: LivePerson; onOpen?: OpenPerson }) {
  return (
    <>
      <Avatar name={person.name} size="sm" />
      <div className="min-w-0 flex-1">
        {person.id ? (
          <PersonLink
            id={person.id}
            onOpen={onOpen}
            className="block truncate text-sm font-sans-semibold text-ink hover:underline"
          >
            {person.name}
          </PersonLink>
        ) : (
          <p className="truncate text-sm font-sans-semibold text-ink">{person.name}</p>
        )}
        {person.line ? <p className="truncate text-sm text-ink-muted">{person.line}</p> : null}
        {person.shared ? (
          <p className="line-clamp-2 break-words text-sm text-ink">{person.shared}</p>
        ) : person.sourceUrl ? (
          <p className="truncate text-xs text-ink-muted">
            Named on{" "}
            <TextLink href={person.sourceUrl} external>
              {hostOf(person.sourceUrl)}
            </TextLink>
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {person.fit != null ? (
          <span className="text-sm font-sans-semibold text-ink">{person.fit}% fit</span>
        ) : null}
        {person.checked ? (
          <Badge tone="success">Checked</Badge>
        ) : (
          <Badge tone="neutral">Checking</Badge>
        )}
        {person.openToTalk ? (
          <span className="text-xs font-sans-medium text-success">Open to talk</span>
        ) : null}
      </div>
    </>
  );
}

/** The people of a running search, best first. Rows arrive, get their score and move
 * into order while the person watches. */
export function LivePeople({
  goalId,
  run,
  stoppable = true,
  onOpen,
}: {
  goalId: string;
  run: MeetPeopleRun | null;
  /** False where the page has its own way to stop the search. */
  stoppable?: boolean;
  /** Opens a person over the page. Without it, their name goes to the People page. */
  onOpen?: OpenPerson;
}) {
  const still = useReducedMotion();
  const people = livePeople(run);
  const count = people.length;
  const title = count ? `${count} ${count === 1 ? "person" : "people"} so far` : "People";
  return (
    <section className="min-w-0 overflow-hidden rounded-card border border-line bg-surface">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
        <h2 role="status" className="font-sans-semibold text-ink">
          {title}
        </h2>
        {stoppable && run && !run.stop ? <StopSearch goalId={goalId} run={run} /> : null}
      </div>
      <ul className="divide-y divide-line border-t border-line">
        {people.map((person) => (
          <motion.li
            key={person.name.trim().toLowerCase()}
            layout={still ? false : "position"}
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex min-h-14 items-center gap-3 bg-surface px-4 py-3"
          >
            <Row person={person} onOpen={onOpen} />
          </motion.li>
        ))}
        {Array.from({ length: Math.max(count ? 1 : 0, WAITING_ROWS - count) }, (_, i) => (
          <WaitingRow key={`waiting-${i}`} />
        ))}
      </ul>
      <p className="border-t border-line px-4 py-3 text-sm text-ink-muted">
        {count
          ? "The order can still change, and a few may drop out after the full check."
          : "They show here one by one."}
      </p>
    </section>
  );
}
