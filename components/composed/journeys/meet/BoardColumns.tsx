"use client";

import { useState } from "react";

import { Tabs } from "@/components/ui/Tabs";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { BOARD_COLUMNS, boardOf, stillToMeet, type BoardColumn } from "@/lib/data/conversations";

import { BoardCard } from "./BoardCard";

export const STAGE_COLOURS: Record<BoardColumn, string> = {
  written: "bg-accent-line",
  sent: "bg-sky-light",
  answered: "bg-accent",
  call_booked: "bg-accent-hover",
  met: "bg-success",
};

/** More than this in one stage reads better as a list. */
const MOST_CARDS = 20;

/** The five stages. They scroll sideways until there is room; a phone shows one, picked
 * from a strip that keeps the size of the others in sight. */
export function BoardColumns({
  people,
  stage: only = "",
  wanted,
  onNotNow,
}: {
  people: MeetPerson[];
  /** The only stage to show, when one was picked. */
  stage?: BoardColumn | "";
  wanted?: number;
  onNotNow: (person: MeetPerson) => void;
}) {
  const board = boardOf(people);
  const columns = BOARD_COLUMNS.filter((column) => !only || column.id === only);
  const toGo = stillToMeet(wanted, board.met.length);
  const [stage, setStage] = useState<BoardColumn>(
    () => only || (BOARD_COLUMNS.find((column) => board[column.id].length)?.id ?? "written"),
  );
  return (
    <>
      <div className={`mb-3 sm:hidden ${only ? "hidden" : ""}`}>
        <Tabs
          items={BOARD_COLUMNS.map(({ id, label }) => ({ id, label, count: board[id].length }))}
          activeId={stage}
          onChange={(id) => setStage(id as BoardColumn)}
        />
      </div>
      <div className="flex items-stretch gap-3 sm:-m-1 sm:snap-x sm:snap-mandatory sm:overflow-x-auto sm:p-1 xl:grid xl:grid-cols-board">
        {columns.map((column) => (
          <section
            key={column.id}
            aria-labelledby={`column-${column.id}`}
            className={`flex w-full min-w-0 shrink-0 snap-center flex-col rounded-card bg-mist px-2.5 py-3 sm:min-h-96 sm:w-60 xl:min-h-board xl:w-auto ${column.id === stage ? "" : "max-sm:hidden"}`}
          >
            <div className="flex items-center gap-2 px-1">
              <span
                aria-hidden
                className={`h-3 w-3 shrink-0 rounded ${STAGE_COLOURS[column.id]}`}
              />
              <h2 id={`column-${column.id}`} className="text-sm font-sans-semibold text-ink">
                {column.label}
              </h2>
              <span className="ml-auto rounded-chip border border-line bg-paper px-2 text-xs text-ink-muted">
                {board[column.id].length}
              </span>
            </div>
            <p className="mb-2.5 mt-0.5 px-1 text-xs text-ink-muted">{column.hint}</p>
            {board[column.id].length ? (
              <ul className="grid grid-cols-1 gap-2">
                {board[column.id].slice(0, MOST_CARDS).map((person) => (
                  <BoardCard
                    key={person.id}
                    person={person}
                    column={column.id}
                    onNotNow={onNotNow}
                  />
                ))}
              </ul>
            ) : (
              <p className="px-1 text-sm text-ink-muted">Nobody here</p>
            )}
            {board[column.id].length > MOST_CARDS ? (
              <TextLink
                href={`/conversations?view=list&stage=${column.id}`}
                className="mt-2 px-1 py-1 text-sm"
              >
                See all {board[column.id].length} as a list
              </TextLink>
            ) : null}
            {column.id === "met" && toGo && !only ? (
              <div className="mt-2.5 rounded-card border border-dashed border-line-strong px-3 py-2.5 text-sm">
                <p className="font-sans-semibold text-ink">{toGo.title}</p>
                <p className="text-ink-muted">{toGo.text}</p>
                <TextLink href="/contacts" className="mt-1 inline-block py-1 max-sm:py-3">
                  See who is next
                </TextLink>
              </div>
            ) : null}
            {column.foot ? (
              <p className="mt-auto px-1 pt-3 text-xs text-ink-muted">{column.foot}</p>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}
