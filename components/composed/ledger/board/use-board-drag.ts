"use client";

import { useState } from "react";
import type { DragEvent } from "react";

import { openDialog, showToast } from "@/lib/ledger/ui-store";
import { moveTo } from "@/lib/ledger/work-keep";
import { placeArg, stopForCard } from "@/lib/ledger/work-self";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

import { SENT_YOURSELF } from "./SentYourselfDialog";

interface Place {
  column: string;
  at: number;
}

/** Everything that moves a card, by dragging or from its menu. */
export function useBoardDrag() {
  const { pipeline } = usePipeline();
  const { board } = useWork();
  const [card, setCard] = useState("");
  const [over, setOver] = useState<Place | null>(null);

  const place = (event: DragEvent<HTMLElement>, column: string): Place => {
    const others = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-card]")].filter(
      (entry) => entry.dataset.card !== card,
    );
    const at = others.findIndex((entry) => {
      const box = entry.getBoundingClientRect();
      return event.clientY < box.top + box.height / 2;
    });
    return { column, at: at < 0 ? others.length : at };
  };
  const end = () => {
    setCard("");
    setOver(null);
  };
  const move = (id: string, columnId: string, at = 0) => {
    const from = board.find((column) => column.cards.some((entry) => entry.id === id));
    const moved = from?.cards.find((entry) => entry.id === id);
    const to = board.find((column) => column.id === columnId);
    if (!moved || !from || !to) return;
    if (from === to && from.cards.indexOf(moved) === at) return;
    if (stopForCard(pipeline, id, columnId)) {
      openDialog(SENT_YOURSELF, placeArg(id, columnId, at));
      return;
    }
    const undo = moveTo(pipeline, moved, columnId, at);
    if (from !== to) showToast(`${moved.name} moved to ${to.name}`, undo);
    window.requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`[data-card="${id}"] .cmv button`)?.focus(),
    );
  };
  return {
    card,
    over,
    move,
    end,
    start: setCard,
    hover: (event: DragEvent<HTMLElement>, column: string) => {
      if (!card) return;
      event.preventDefault();
      const next = place(event, column);
      if (over?.column !== next.column || over.at !== next.at) setOver(next);
    },
    leave: (event: DragEvent<HTMLElement>) => {
      const to = event.relatedTarget;
      if (!(to instanceof Node) || !event.currentTarget.contains(to)) setOver(null);
    },
    drop: (event: DragEvent<HTMLElement>, column: string) => {
      if (!card) return;
      event.preventDefault();
      const { at } = place(event, column);
      end();
      move(card, column, at);
    },
  };
}

export type BoardDrag = ReturnType<typeof useBoardDrag>;
