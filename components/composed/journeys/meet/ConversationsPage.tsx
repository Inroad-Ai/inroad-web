"use client";

import Link from "next/link";
import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { useListQuery } from "@/hooks/useListQuery";
import { usePagination } from "@/hooks/usePagination";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { conversationFilters, conversationRows } from "@/lib/data/conversation-list";
import { boardOf, BOARD_COLUMNS, headline, needsToday, notNowBar } from "@/lib/data/conversations";
import { useChoosing, useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { BoardColumns } from "./BoardColumns";
import { BoardEmpty, BoardLoading } from "./BoardStates";
import { ConversationList } from "./ConversationList";
import { ConversationTools } from "./ConversationTools";
import { MeetGate } from "./MeetGate";
import { NotNowBar } from "./NotNowBar";
import { NotNowDialog } from "./NotNowDialog";

const PAGE = {
  title: "Conversations",
  icon: "kanban",
  info: "Everyone you write to, from first message to meeting.",
};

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
    <nav aria-label="View" className="flex w-fit gap-0.5 rounded-md bg-surface-raised p-1 text-sm">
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

function ReadMessages({ waiting }: { waiting: number }) {
  if (!waiting) return null;
  return (
    <Button href="/messages" size="sm" icon={<Ic n="mail" />}>
      {`Read ${waiting} ${waiting === 1 ? "message" : "messages"}`}
    </Button>
  );
}

function Board({ goalId, people }: { goalId: string; people: MeetPerson[] }) {
  const { params, text, set, setText } = useListQuery();
  const list = params.get("view") === "list";
  const filters = { ...conversationFilters(params), q: text };
  const rows = conversationRows(people, filters);
  const total = conversationRows(people, { q: "", stage: "", mine: false }).length;
  const pages = usePagination(rows, ROWS_PAGE, JSON.stringify(filters));
  const clear = () => {
    setText("");
    set({ stage: "", turn: "" });
  };
  const choosing = useChoosing(goalId);
  const [asking, setAsking] = useState<MeetPerson | null>(null);
  const wanted = choosing.status === "ready" ? choosing.data.people_to_meet : undefined;
  const narrowed = Boolean(text || filters.stage || filters.mine);
  const views = <ViewSwitch list={list} query={params.toString()} />;
  return (
    <ListPage
      {...PAGE}
      actions={<ReadMessages waiting={boardOf(people).written.length} />}
      summary={headline(needsToday(people))}
      tools={
        needsTools(total) || narrowed ? (
          <ConversationTools
            filters={filters}
            text={text}
            onText={setText}
            onSet={set}
            onClear={clear}
            found={rows.length}
          >
            <div className="order-last max-sm:w-full sm:ml-auto">{views}</div>
          </ConversationTools>
        ) : total ? (
          views
        ) : null
      }
      pages={list && total ? pages : undefined}
      below={<NotNowBar goalId={goalId} people={people} />}
    >
      {!total ? (
        // Everyone left said not now, so the bar below is all there is.
        <BoardEmpty />
      ) : !rows.length ? (
        <NoMatch total={total} many="conversations" onClear={clear} />
      ) : list ? (
        <ConversationList rows={pages.pageItems} />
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
      {asking ? (
        <NotNowDialog goalId={goalId} person={asking} onClose={() => setAsking(null)} />
      ) : null}
    </ListPage>
  );
}

function Body({ goalId }: { goalId: string }) {
  const state = useMeetGoalPeople(goalId);
  if (state.status === "ready") {
    const people = uniquePeople(state.data);
    const board = boardOf(people);
    const onBoard = BOARD_COLUMNS.some((column) => board[column.id].length);
    if (onBoard || notNowBar(people)) return <Board goalId={goalId} people={people} />;
  }
  return (
    <ListPage {...PAGE}>
      {state.status === "loading" ? (
        <BoardLoading />
      ) : state.status === "error" ? (
        <ErrorBlock what="your conversations" message={state.message} onRetry={state.reload} />
      ) : (
        <BoardEmpty />
      )}
    </ListPage>
  );
}

export function ConversationsPage() {
  return (
    <Screen>
      <MeetGate page={PAGE}>{(goal) => <Body key={goal.id} goalId={goal.id} />}</MeetGate>
    </Screen>
  );
}
