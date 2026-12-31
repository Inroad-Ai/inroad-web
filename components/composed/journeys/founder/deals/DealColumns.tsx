"use client";

import { useState } from "react";

import { BOARD_COLUMNS, canMove, type BoardColumn, type Deal } from "@/lib/founder/deals";

import { DealCard, type DealMoves } from "./DealCard";

const FIRST_CARDS = 4;

const DOTS: Record<BoardColumn, string> = {
  written: "bg-accent-line",
  sent: "bg-sky-light",
  answered: "bg-accent",
  call_booked: "bg-accent-hover",
  customer: "bg-success",
};

function Column({
  column,
  cards,
  now,
  dragged,
  moves,
}: {
  column: (typeof BOARD_COLUMNS)[number];
  cards: Deal[];
  now: number;
  dragged: Deal | null;
  moves: DealMoves;
}) {
  const [all, setAll] = useState(false);
  const [over, setOver] = useState(false);
  const extra = cards.length - FIRST_CARDS;
  const accepts = dragged ? canMove(dragged, column.id) : false;
  return (
    <section
      aria-labelledby={`column-${column.id}`}
      onDragOver={(event) => {
        if (!accepts) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (dragged && accepts) moves.onMove(dragged, column.id);
      }}
      className={`flex min-h-96 w-4/5 min-w-0 shrink-0 snap-center flex-col rounded-card bg-mist px-2.5 py-3 sm:w-60 xl:min-h-board xl:w-auto ${
        over ? "ring-2 ring-accent" : ""
      }`}
    >
      <div className="flex items-center gap-2 px-1">
        <span aria-hidden className={`h-3 w-3 shrink-0 rounded ${DOTS[column.id]}`} />
        <h3 id={`column-${column.id}`} className="text-sm font-sans-semibold text-ink">
          {column.label}
        </h3>
        <span className="ml-auto rounded-chip border border-line bg-paper px-2 text-xs text-ink-muted">
          {cards.length}
        </span>
      </div>
      <p className="mb-2.5 mt-0.5 px-1 text-xs text-ink-muted">{column.hint}</p>
      {cards.length ? (
        <ul className="grid grid-cols-1 gap-2">
          {(all ? cards : cards.slice(0, FIRST_CARDS)).map((card) => (
            <DealCard key={card.id} card={card} now={now} moves={moves} />
          ))}
        </ul>
      ) : (
        <p className="px-1 text-sm text-ink-muted">Nothing here now</p>
      )}
      {extra > 0 ? (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((open) => !open)}
          className="mt-2 self-start rounded-sm px-1 py-1 text-sm text-ink-muted hover:text-ink max-sm:min-h-11"
        >
          {all ? "Show fewer" : `${extra} more`}
        </button>
      ) : null}
      {column.foot ? (
        <p className="mt-auto px-1 pt-3 text-xs text-ink-muted">{column.foot}</p>
      ) : null}
    </section>
  );
}

/** The five stages. They scroll sideways, one at a time on a phone, until there is room. */
export function DealColumns({
  board,
  now,
  onMove,
}: {
  board: Record<BoardColumn, Deal[]>;
  now: number;
  onMove: DealMoves["onMove"];
}) {
  const [dragged, setDragged] = useState<Deal | null>(null);
  const tracked: DealMoves = {
    onMove: (card, column) => {
      setDragged(null);
      onMove(card, column);
    },
    onDragStart: setDragged,
    onDragEnd: () => setDragged(null),
  };
  return (
    <div className="-m-1 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto p-1 xl:grid xl:grid-cols-board">
      {BOARD_COLUMNS.map((column) => (
        <Column
          key={column.id}
          column={column}
          cards={board[column.id]}
          now={now}
          dragged={dragged}
          moves={tracked}
        />
      ))}
    </div>
  );
}
