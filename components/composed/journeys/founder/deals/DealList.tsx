"use client";

import Link from "next/link";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import { BOARD_COLUMNS, cardLine, type BoardColumn, type Deal } from "@/lib/founder/deals";
import { ROWS_PAGE } from "@/lib/list-page";

import { MoveMenu, type DealMoves } from "./DealCard";

/** The same cards in one list, furthest along first. */
export function DealList({
  board,
  now,
  onMove,
}: {
  board: Record<BoardColumn, Deal[]>;
  now: number;
  onMove: DealMoves["onMove"];
}) {
  const rows = [...BOARD_COLUMNS]
    .reverse()
    .flatMap((column) => board[column.id].map((card) => ({ card, stage: column.label })));
  const pages = usePagination(rows, ROWS_PAGE);
  return (
    <>
      <ul className="divide-y divide-line rounded-card border border-line bg-paper">
        {pages.pageItems.map(({ card, stage }) => (
          <li key={card.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            <Link
              href={card.href}
              className="flex min-w-0 items-center gap-2 rounded-sm font-sans-semibold text-ink underline-offset-4 hover:underline max-sm:min-h-11 max-sm:flex-1 max-sm:basis-20 sm:w-60"
            >
              <CompanyLogo logoUrl={card.logoUrl} seed={card.name} size="sm" />
              <span className="min-w-0 break-words">{card.name}</span>
            </Link>
            <p className="order-last w-full min-w-0 text-ink-muted sm:order-none sm:w-auto sm:flex-1">
              {cardLine(card, now)}
            </p>
            <span className="ml-auto shrink-0 rounded-chip tiny:order-last tiny:ml-0 border border-line px-2 text-xs text-ink-muted">
              {stage}
            </span>
            <MoveMenu card={card} onMove={onMove} />
          </li>
        ))}
      </ul>
      <Pagination {...pages} onChange={pages.setPage} />
    </>
  );
}
