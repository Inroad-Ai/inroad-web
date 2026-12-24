"use client";

import { useRef } from "react";
import type { KeyboardEvent } from "react";

import { INFO } from "@/lib/ledger/data";
import type { PipelineKey } from "@/lib/ledger/types";

import { Icon } from "../../ui/Icon";

export interface PipelineCard {
  key: PipelineKey;
  text: string;
}

interface PipelineCardsProps {
  cards: PipelineCard[];
  chosen: PipelineKey | null;
  /** True when a press starts the work, so arrow keys must not press for the person. */
  starts: boolean;
  onPick: (pipeline: PipelineKey) => void;
  onLook: (pipeline: PipelineKey | null) => void;
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function PipelineCards({ cards, chosen, starts, onPick, onLook }: PipelineCardsProps) {
  const group = useRef<HTMLDivElement>(null);
  const move = (event: KeyboardEvent, index: number) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + cards.length) % cards.length;
    group.current?.querySelectorAll<HTMLElement>("button")[next]?.focus();
    const card = cards[next];
    if (card && !starts) onPick(card.key);
  };
  const first = Math.max(
    0,
    cards.findIndex((card) => card.key === chosen),
  );
  return (
    <div className="cds" ref={group} role={starts ? "group" : "radiogroup"} aria-label="Pipelines">
      {cards.map(({ key, text }, index) => (
        <button
          key={key}
          type="button"
          role={starts ? undefined : "radio"}
          aria-checked={starts ? undefined : chosen === key}
          tabIndex={starts || index === first ? 0 : -1}
          className={`cd ${chosen === key ? "on" : ""}`}
          onClick={() => onPick(key)}
          onKeyDown={(event) => move(event, index)}
          onMouseEnter={() => onLook(key)}
          onMouseLeave={() => onLook(null)}
        >
          <Icon name={INFO[key].icon} size={19} />
          <b>{INFO[key].name}</b>
          <small>{text}</small>
        </button>
      ))}
    </div>
  );
}
