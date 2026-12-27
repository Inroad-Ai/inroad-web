import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import type { CallPerson } from "@/lib/api-client/meet-calls-pending";
import { BOARD_COLUMNS, boardOf, cardAge, cardLine } from "@/lib/data/conversations";

import { STAGE_COLOURS } from "./BoardColumns";

/** The same people as the board, one row each, in stage order. */
export function ConversationList({ people }: { people: CallPerson[] }) {
  const board = boardOf(people);
  return (
    <ul className="divide-y divide-line rounded-card border border-line-strong bg-paper">
      {BOARD_COLUMNS.flatMap((column) =>
        board[column.id].map((person) => (
          <li key={person.id}>
            <Link
              href={`/conversations/${person.id}`}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm hover:bg-surface-raised"
            >
              <Avatar name={person.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-sans-semibold text-ink">{person.name}</span>
                <span className="block truncate text-ink-muted" title={cardLine(person)}>
                  {cardLine(person)}
                </span>
              </span>
              <span className="flex items-center gap-2 text-ink">
                <span
                  aria-hidden
                  className={`h-3 w-3 shrink-0 rounded ${STAGE_COLOURS[column.id]}`}
                />
                {column.label}
              </span>
              <span className="w-20 text-right text-xs text-ink-muted">
                {cardAge(person, column.id)}
              </span>
            </Link>
          </li>
        )),
      )}
    </ul>
  );
}
