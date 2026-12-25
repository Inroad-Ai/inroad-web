"use client";

import { personAt } from "@/lib/ledger/draft-plain";
import type { BoardCard } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { cardNow } from "@/lib/ledger/work-truth";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { ItemMark } from "../ui/ItemMark";

import { CardExtra } from "./CardExtra";
import { CardMove } from "./CardMove";
import { useCardStep } from "./use-card-step";

interface CardProps {
  card: BoardCard;
  columnId: string;
  dragged: boolean;
  onDrag: (id: string) => void;
  onDragEnd: () => void;
  onMove: (columnId: string) => void;
}

export function Card({ card: saved, columnId, dragged, onDrag, onDragEnd, onMove }: CardProps) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const step = useCardStep(saved, columnId);
  const card = cardNow(pipeline, work, columnId, saved);
  const item = work.items.find((entry) =>
    pipeline === "map" ? personAt(entry.name) === card.name : entry.name === card.name,
  );
  const open = item ? () => openPanel("item", String(item.index)) : step?.run;
  const name = (
    <>
      <ItemMark name={card.name} size={26} />
      <b>{card.name}</b>
    </>
  );
  return (
    <article
      className={`crd ${card.tone}${dragged ? " drg" : ""}`}
      data-card={card.id}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", card.name);
        onDrag(card.id);
      }}
      onDragEnd={onDragEnd}
    >
      <div className="crt">
        {open ? (
          <button type="button" className="crh" onClick={open}>
            {name}
          </button>
        ) : (
          <div className="crh">{name}</div>
        )}
        <CardMove card={card} columnId={columnId} onMove={onMove} />
      </div>
      <CardExtra card={card} columnId={columnId} />
      <div className="crf">
        {step ? (
          <Button
            small
            look={card.tone === "bl" || card.tone === "am" ? "primary" : "plain"}
            onClick={step.run}
          >
            {step.label}
          </Button>
        ) : null}
        <span className="gx" />
        <small>{card.when}</small>
      </div>
    </article>
  );
}
