"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { PageHeader } from "@/components/ui/PageHeader";
import { useListQuery } from "@/hooks/useListQuery";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { conversationFilters, conversationRows } from "@/lib/data/conversation-list";
import { boardOf, BOARD_COLUMNS, headline, needsToday, notNowBar } from "@/lib/data/conversations";
import { useChoosing, useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";

import { BoardColumns } from "./BoardColumns";
import { BoardEmpty, BoardFailed, BoardLoading } from "./BoardStates";
import { ConversationList } from "./ConversationList";
import { ConversationTools } from "./ConversationTools";
import { MeetGate } from "./MeetGate";
import { NotNowBar } from "./NotNowBar";
import { NotNowDialog } from "./NotNowDialog";

function ViewSwitch({ list, query }: { list: boolean; query: string }) {
  const to = (view: string) => {
    const next = new URLSearchParams(query);
    if (view) next.set("view", view);
    else next.delete("view");
    return next.size ? `/conversations?${next}` : "/conversations";
  };
  const views = [
    { href: to(""), label: "By stage", on: !list },
    { href: to("list"), label: "As a list", on: list },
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

function Board({ goalId, people }: { goalId: string; people: MeetPerson[] }) {
  const { params, text, set, setText } = useListQuery();
  const list = params.get("view") === "list";
  const filters = { ...conversationFilters(params), q: text };
  const rows = conversationRows(people, filters);
  const clear = () => {
    setText("");
    set({ stage: "", turn: "" });
  };
  const choosing = useChoosing(goalId);
  const [asking, setAsking] = useState<MeetPerson | null>(null);
  const wanted = choosing.status === "ready" ? choosing.data.people_to_meet : undefined;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-sans-semibold text-ink">{headline(needsToday(people))}</h2>
        <ViewSwitch list={list} query={params.toString()} />
      </div>
      <div className="mb-4">
        <ConversationTools
          filters={filters}
          text={text}
          onText={setText}
          onSet={set}
          onClear={clear}
        />
      </div>
      {!rows.length ? (
        <EmptyBlock
          title="No conversation matches"
          action={
            <Button size="sm" variant="quiet" onClick={clear}>
              Clear filters
            </Button>
          }
        >
          Try another name, or another stage.
        </EmptyBlock>
      ) : list ? (
        <ConversationList rows={rows} />
      ) : (
        <BoardColumns
          // A phone shows one stage: a new search opens the first one with a match.
          key={`${filters.stage}:${text.trim()}`}
          people={rows.map((row) => row.person)}
          stage={filters.stage}
          wanted={wanted}
          onNotNow={setAsking}
        />
      )}
      <NotNowBar goalId={goalId} people={people} />
      {asking ? (
        <NotNowDialog goalId={goalId} person={asking} onClose={() => setAsking(null)} />
      ) : null}
    </>
  );
}

export function ConversationsPage() {
  const { active } = useGoals();
  const goalId = active?.journey === "meet_people" ? active.id : undefined;
  const state = useMeetGoalPeople(goalId);
  const people: MeetPerson[] = state.status === "ready" ? uniquePeople(state.data) : [];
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
            <Button href="/messages" size="sm" icon={<Ic n="mail" />}>
              {label}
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
