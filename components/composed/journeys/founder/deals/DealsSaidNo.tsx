"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import { saveResult } from "@/lib/data/founder-calls";
import type { Deal } from "@/lib/founder/deals";
import { byReason, reasonLine } from "@/lib/founder/lost-reasons";

import { MoveMenu, type DealMoves } from "./DealCard";
import { LostReason } from "./LostReason";

/** Who said no and why, grouped by the reason the founder wrote down. */
export function DealsSaidNo({
  goalId,
  cards,
  onMove,
}: {
  goalId: string;
  cards: Deal[];
  onMove: DealMoves["onMove"];
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  if (!cards.length) return null;
  const line = reasonLine(cards);

  async function keep(card: Deal, reason: string) {
    if (!card.personId) return;
    setBusy(true);
    setProblem(null);
    try {
      await saveResult(goalId, card.personId, "no", null, reason);
    } catch {
      setProblem(`The reason for ${card.name} was not saved. Try again.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 rounded-card border border-line bg-paper px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-accent">
          <Ic n="info" size="s" />
        </span>
        <p className="min-w-0 flex-1 basis-48 break-words text-ink">
          {cards.length} said no. {line}
        </p>
        <Button
          type="button"
          size="sm"
          variant="quiet"
          aria-expanded={open}
          className="ml-auto max-sm:h-11"
          onClick={() => setOpen((now) => !now)}
        >
          {open ? "Hide" : "See why they said no"}
        </Button>
      </div>
      {open ? (
        <div className="mt-3 grid gap-4">
          {byReason(cards).map((group) => (
            <section key={group.reason}>
              <h3 className="font-sans-semibold text-ink">
                {group.reason} ({group.cards.length})
              </h3>
              <ul className="divide-y divide-line">
                {group.cards.map((card) => (
                  <li key={card.id} className="flex flex-wrap items-center gap-3 py-2">
                    <span className="min-w-0 flex-1 basis-40 break-words">
                      <span className="block font-sans-semibold text-ink">{card.name}</span>
                      {card.notes ? (
                        <span className="block text-ink-muted">{card.notes}</span>
                      ) : null}
                    </span>
                    {card.personId ? (
                      <LostReason
                        name={card.name}
                        value={card.lostReason ?? ""}
                        disabled={busy}
                        onChange={(reason) => void keep(card, reason)}
                      />
                    ) : null}
                    <MoveMenu card={card} onMove={onMove} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}
      {problem ? (
        <Notice boxed className="mt-3">
          {problem}
        </Notice>
      ) : null}
    </div>
  );
}
