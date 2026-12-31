"use client";

import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { Menu } from "@/components/ui/Menu";
import {
  ageLabel,
  cardAction,
  cardLine,
  COLUMN_LABEL,
  historyOf,
  isQuiet,
  moveTargets,
  type Deal,
  type DealColumn,
} from "@/lib/founder/deals";

export interface DealMoves {
  onMove: (card: Deal, column: DealColumn) => void;
  onDragStart: (card: Deal) => void;
  onDragEnd: () => void;
}

/** Moves a card without dragging it. */
export function MoveMenu({ card, onMove }: { card: Deal; onMove: DealMoves["onMove"] }) {
  const targets = moveTargets(card);
  if (!targets.length) return null;
  return (
    <Menu
      label={`Move ${card.name}`}
      trigger={<Ic n="dots" size="s" />}
      triggerClassName="grid h-8 w-8 shrink-0 place-items-center rounded-sm text-ink-muted hover:bg-surface-raised max-sm:h-11 max-sm:w-11"
      items={targets.map((column) => ({
        key: column,
        label: COLUMN_LABEL[column],
        onSelect: () => onMove(card, column),
      }))}
    />
  );
}

export function DealCard({ card, now, moves }: { card: Deal; now: number; moves: DealMoves }) {
  const action = cardAction(card, now);
  const age = ageLabel(card, now);
  const line = cardLine(card, now);
  const history = card.column === "customer" ? historyOf(card) : [];
  const tone = isQuiet(card, now)
    ? "border-warning/40 bg-warning-subtle/30"
    : card.column === "answered" || card.column === "call_booked"
      ? "border-accent-line bg-paper ring-2 ring-accent-subtle"
      : "border-line-strong bg-paper";

  return (
    <li
      draggable={moveTargets(card).length > 0}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", card.name);
        moves.onDragStart(card);
      }}
      onDragEnd={moves.onDragEnd}
      className={`min-w-0 rounded-card border px-3 py-2.5 text-sm shadow-sm ${tone}`}
    >
      <div className="flex items-start gap-1">
        <Link
          href={card.href}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-sm font-sans-semibold text-ink underline-offset-4 hover:underline max-sm:min-h-11"
        >
          <CompanyLogo logoUrl={card.logoUrl} seed={card.name} size="sm" />
          <span className="line-clamp-2 min-w-0 break-words">{card.name}</span>
        </Link>
        <MoveMenu card={card} onMove={moves.onMove} />
      </div>
      {line ? <p className="mt-1.5 line-clamp-3 break-words text-ink-muted">{line}</p> : null}
      {history.length ? (
        <ol className="mt-2 grid gap-1.5 border-l-2 border-success/30 pl-3 text-xs text-ink">
          {history.map((step) => (
            <li key={step.label} className="flex gap-2">
              <span className="w-14 shrink-0 text-ink-muted">{step.date}</span>
              <span className="min-w-0 break-words">{step.label}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {action || age ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {action ? (
            <Button
              href={action.href}
              size="sm"
              variant={action.main ? "primary" : "quiet"}
              className="max-sm:h-11"
            >
              {action.label}
            </Button>
          ) : null}
          <span className="ml-auto whitespace-nowrap text-xs text-ink-muted">{age}</span>
        </div>
      ) : null}
    </li>
  );
}
