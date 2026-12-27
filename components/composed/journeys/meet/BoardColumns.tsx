import { TextLink } from "@/components/ui/TextLink";
import type { CallPerson } from "@/lib/api-client/meet-calls-pending";
import { BOARD_COLUMNS, boardOf, stillToMeet, type BoardColumn } from "@/lib/data/conversations";

import { BoardCard } from "./BoardCard";

export const STAGE_COLOURS: Record<BoardColumn, string> = {
  written: "bg-accent-line",
  sent: "bg-sky-light",
  answered: "bg-accent",
  call_booked: "bg-accent-hover",
  met: "bg-success",
};

/** The five stages. They scroll sideways, one at a time on a phone, until there is room. */
export function BoardColumns({
  people,
  wanted,
  onNotNow,
}: {
  people: CallPerson[];
  wanted?: number;
  onNotNow?: (person: CallPerson) => void;
}) {
  const board = boardOf(people);
  const toGo = stillToMeet(wanted, board.met.length);
  return (
    <div className="-m-1 flex snap-x snap-mandatory items-stretch gap-3 overflow-x-auto p-1 xl:grid xl:grid-cols-board">
      {BOARD_COLUMNS.map((column) => (
        <section
          key={column.id}
          aria-labelledby={`column-${column.id}`}
          className="flex min-h-96 w-4/5 min-w-0 shrink-0 snap-center flex-col rounded-card bg-mist px-2.5 py-3 sm:w-60 xl:min-h-board xl:w-auto"
        >
          <div className="flex items-center gap-2 px-1">
            <span aria-hidden className={`h-3 w-3 shrink-0 rounded ${STAGE_COLOURS[column.id]}`} />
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
              {board[column.id].map((person) => (
                <BoardCard key={person.id} person={person} column={column.id} onNotNow={onNotNow} />
              ))}
            </ul>
          ) : (
            <p className="px-1 text-sm text-ink-muted">Nobody here</p>
          )}
          {column.id === "met" && toGo ? (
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
  );
}
