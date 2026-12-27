"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import type { CallChoosing, CallPerson } from "@/lib/api-client/meet-calls-pending";
import { boardOf, BOARD_COLUMNS, headline, needsToday, notNowBar } from "@/lib/data/conversations";
import { useChoosing, useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";

import { BoardColumns } from "./BoardColumns";
import { BoardEmpty, BoardFailed, BoardLoading } from "./BoardStates";
import { ConversationList } from "./ConversationList";
import { MeetGate } from "./MeetGate";
import { NotNowBar } from "./NotNowBar";
import { NotNowDialog } from "./NotNowDialog";

function ViewSwitch({ list }: { list: boolean }) {
  const views = [
    { href: "/conversations", label: "By stage", on: !list },
    { href: "/conversations?view=list", label: "As a list", on: list },
  ];
  return (
    <nav aria-label="View" className="flex gap-0.5 rounded-md bg-surface-raised p-1 text-sm">
      {views.map((view) => (
        <Link
          key={view.label}
          href={view.href}
          replace
          scroll={false}
          aria-current={view.on ? "page" : undefined}
          className={`inline-flex h-8 items-center whitespace-nowrap rounded-sm px-3 max-sm:h-11 ${
            view.on ? "bg-paper font-sans-semibold text-ink shadow-sm" : "text-ink-muted"
          }`}
        >
          {view.label}
        </Link>
      ))}
    </nav>
  );
}

function Board({ goalId, people }: { goalId: string; people: CallPerson[] }) {
  const list = useSearchParams().get("view") === "list";
  const choosing = useChoosing(goalId);
  const [asking, setAsking] = useState<CallPerson | null>(null);
  const [hidden, setHidden] = useState(false);
  // The API knows "not now" once it sends the field, set or not.
  const canSayNotNow = !hidden && people.some((person) => person.not_now !== undefined);
  const wanted =
    choosing.status === "ready" ? (choosing.data as CallChoosing).people_to_meet : undefined;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-sans-semibold text-ink">{headline(needsToday(people))}</h2>
        <ViewSwitch list={list} />
      </div>
      {list ? (
        <ConversationList people={people} />
      ) : (
        <BoardColumns
          people={people}
          wanted={wanted}
          onNotNow={canSayNotNow ? setAsking : undefined}
        />
      )}
      <NotNowBar goalId={goalId} people={people} />
      {asking ? (
        <NotNowDialog
          goalId={goalId}
          person={asking}
          onClose={() => setAsking(null)}
          onMissing={() => setHidden(true)}
        />
      ) : null}
    </>
  );
}

export function ConversationsPage() {
  const { active } = useGoals();
  const goalId = active?.journey === "meet_people" ? active.id : undefined;
  const state = useMeetGoalPeople(goalId);
  const people: CallPerson[] = state.status === "ready" ? uniquePeople(state.data) : [];
  const board = boardOf(people);
  const waiting = board.written.length;
  const label = `Read ${waiting} ${waiting === 1 ? "message" : "messages"}`;
  return (
    <Screen>
      <PageHeader
        title="Conversations"
        icon="kanban"
        info="Everyone you write to, from first message to meeting."
        actions={
          waiting ? (
            <Button
              href="/messages"
              size="sm"
              className="max-sm:h-11 max-sm:w-11"
              icon={<Ic n="mail" />}
            >
              <span className="max-sm:sr-only">{label}</span>
            </Button>
          ) : null
        }
      />
      <MeetGate>
        {(goal) => {
          if (state.status === "loading") return <BoardLoading />;
          if (state.status === "error") {
            return <BoardFailed message={state.message} onRetry={state.reload} />;
          }
          const onBoard = BOARD_COLUMNS.some((column) => board[column.id].length);
          if (!onBoard && !notNowBar(people)) return <BoardEmpty />;
          return <Board goalId={goal.id} people={people} />;
        }}
      </MeetGate>
    </Screen>
  );
}
