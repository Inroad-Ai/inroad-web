"use client";

import Link from "next/link";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import {
  BOARD_COLUMNS,
  boardOf,
  callIsOver,
  callTime,
  type BoardColumn,
} from "@/lib/data/conversations";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";

import { MeetGate } from "./MeetGate";

function Card({ person, column }: { person: MeetPerson; column: BoardColumn }) {
  const base = `/conversations/${person.id}`;
  const meeting = person.meeting;
  const over = meeting ? callIsOver(meeting) : false;
  const owed = meeting?.promises?.filter((promise) => !promise.done) ?? [];
  const actions: { label: string; href: string }[] = {
    written: [{ label: "Read the message", href: `/messages/new?person=${person.id}` }],
    sent: [{ label: "They answered", href: base }],
    answered: [{ label: "Answer them", href: base }],
    call_booked: [
      ...(over ? [] : [{ label: "Prepare the call", href: `${base}/before` }]),
      { label: over ? "Say how it went" : "After the call", href: `${base}/after` },
      { label: "Change the time", href: base },
    ],
    met: [{ label: "See what is next", href: `${base}/after` }],
  }[column];
  return (
    <li className="rounded-card border border-line bg-paper p-3 text-sm">
      <div className="flex items-center gap-2">
        <Avatar name={person.name} size="sm" />
        <Link
          href={base}
          className="min-w-0 break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
        >
          {person.name}
        </Link>
      </div>
      <p className="mt-1 text-ink-muted">{[person.title, person.org].filter(Boolean).join(", ")}</p>
      {column === "call_booked" && meeting ? (
        <p className="mt-1 text-ink">{callTime(meeting.starts_at)}</p>
      ) : null}
      {column === "met" && owed.length ? (
        <p className="mt-1 text-ink">You owe: {owed[0]?.text}</p>
      ) : null}
      {column === "met" && meeting?.next_step ? (
        <p className="mt-1 text-ink-muted">Next: {meeting.next_step}</p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button key={action.label} href={action.href} size="xs" variant="quiet">
            {action.label}
          </Button>
        ))}
      </div>
    </li>
  );
}

function Board({ goalId }: { goalId: string }) {
  const state = useMeetGoalPeople(goalId);
  if (state.status === "loading") return <Skeleton className="h-64" />;
  if (state.status === "error") {
    return <ErrorBlock what="your conversations" message={state.message} onRetry={state.reload} />;
  }
  const board = boardOf(uniquePeople(state.data));
  if (!BOARD_COLUMNS.some((column) => board[column.id].length)) {
    return (
      <EmptyBlock
        title="No conversations yet"
        action={
          <Button href="/contacts" size="sm">
            Find someone to write to
          </Button>
        }
      >
        A person shows up here once there is a message for them.
      </EmptyBlock>
    );
  }
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      {BOARD_COLUMNS.map((column) => (
        <section
          key={column.id}
          aria-labelledby={`column-${column.id}`}
          className="min-w-0 rounded-card bg-surface-raised p-3"
        >
          <h2
            id={`column-${column.id}`}
            className="flex items-baseline gap-2 text-sm font-sans-semibold text-ink"
          >
            {column.label}
            <span className="text-xs text-ink-muted">{board[column.id].length}</span>
          </h2>
          <p className="mb-3 text-xs text-ink-muted">{column.hint}</p>
          {board[column.id].length ? (
            <ul className="grid gap-2">
              {board[column.id].map((person) => (
                <Card key={person.id} person={person} column={column.id} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">Nobody here</p>
          )}
        </section>
      ))}
    </div>
  );
}

export function ConversationsPage() {
  return (
    <Screen>
      <PageHeader
        title="Conversations"
        icon="kanban"
        info="Everyone you write to, from first message to meeting."
      />
      <MeetGate>{(goal) => <Board goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
