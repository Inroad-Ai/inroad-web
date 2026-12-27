"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { Deal } from "@/lib/founder/deals";

import { SoonTag } from "../SoonTag";
import { MoveMenu, type DealMoves } from "./DealCard";

/** Who said no. We only know a reason when one was written on the company. */
export function DealsSaidNo({ cards, onMove }: { cards: Deal[]; onMove: DealMoves["onMove"] }) {
  const [open, setOpen] = useState(false);
  if (!cards.length) return null;
  return (
    <div className="mt-4 rounded-card border border-line bg-paper px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-accent">
          <Ic n="info" size="s" />
        </span>
        <p className="text-ink">{cards.length} said no.</p>
        <span className="text-ink-muted">Why they said no</span>
        <SoonTag />
        <Button
          type="button"
          size="sm"
          variant="quiet"
          aria-expanded={open}
          className="ml-auto max-sm:h-11"
          onClick={() => setOpen((now) => !now)}
        >
          {open ? "Hide" : "See who said no"}
        </Button>
      </div>
      {open ? (
        <ul className="mt-3 divide-y divide-line">
          {cards.map((card) => (
            <li key={card.id} className="flex items-center gap-3 py-2">
              <span className="font-sans-semibold text-ink">{card.name}</span>
              <span className="min-w-0 flex-1 break-words text-ink-muted">{card.notes}</span>
              <MoveMenu card={card} onMove={onMove} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
