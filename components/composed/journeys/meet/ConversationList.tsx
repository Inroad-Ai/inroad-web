"use client";

import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import type { ConversationRow } from "@/lib/data/conversation-list";
import { BOARD_COLUMNS, cardAge, cardLine, needsYou } from "@/lib/data/conversations";
import { mainAction } from "@/lib/data/meet-list";

import { STAGE_COLOURS } from "./BoardColumns";

const PAGE_SIZE = 15;

/** The same people as the board, one row each, with the next thing to do for those who
 * wait for the user. */
export function ConversationList({ rows }: { rows: ConversationRow[] }) {
  const pages = usePagination(rows, PAGE_SIZE);
  return (
    <div>
      <ul className="divide-y divide-line rounded-card border border-line-strong bg-paper">
        {pages.pageItems.map(({ person, column }) => {
          const action = needsYou(person, column) ? mainAction(person) : null;
          return (
            <li
              key={person.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm hover:bg-surface-raised"
            >
              <Link
                href={`/conversations/${person.id}`}
                className="flex min-h-11 min-w-0 flex-1 basis-48 items-center gap-3 rounded-sm"
              >
                <Avatar name={person.name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-sans-semibold text-ink">{person.name}</span>
                  <span className="block truncate text-ink-muted" title={cardLine(person)}>
                    {cardLine(person)}
                  </span>
                </span>
              </Link>
              <span className="flex items-center gap-2 text-ink sm:w-28">
                <span aria-hidden className={`h-3 w-3 shrink-0 rounded ${STAGE_COLOURS[column]}`} />
                {BOARD_COLUMNS.find((at) => at.id === column)?.label}
              </span>
              <span className="text-xs text-ink-muted sm:w-16">{cardAge(person, column)}</span>
              <span className="max-sm:ml-auto max-sm:empty:hidden sm:w-40 sm:text-right">
                {action ? (
                  <Button href={action.href} size="sm" variant="quiet" className="max-w-full">
                    <span className="truncate">{action.label}</span>
                  </Button>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
    </div>
  );
}
