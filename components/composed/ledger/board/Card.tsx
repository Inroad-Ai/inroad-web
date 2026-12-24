"use client";

import { personAt } from "@/lib/ledger/draft-plain";
import type { BoardCard } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { letterSent } from "@/lib/ledger/work-board";
import { threadOfCard } from "@/lib/ledger/work-keep";
import { REMINDER } from "@/lib/ledger/work-letters";
import { MAIN } from "@/lib/ledger/work-threads";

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
  const reminded = columnId === work.board[1]?.id && letterSent(work, `${REMINDER}${saved.id}`);
  const answered =
    columnId === "answered" && Boolean(work.replySent) && threadOfCard(pipeline, saved) === MAIN;
  const kept = saved.id === "hana-yousaf" && letterSent(work, "notes-hana-yousaf");
  const card = reminded
    ? { ...saved, sub: "Reminder sent today", tone: "" }
    : kept
      ? { ...saved, sub: "You sent the notes", tone: "gr" }
      : answered
        ? { ...saved, tone: "" }
        : saved;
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
