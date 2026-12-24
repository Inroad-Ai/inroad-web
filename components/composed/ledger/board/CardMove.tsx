"use client";

import { useRef } from "react";

import type { BoardCard } from "@/lib/ledger/types";
import { closePopover, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Popover } from "../ui/Popover";

interface CardMoveProps {
  card: BoardCard;
  columnId: string;
  onMove: (columnId: string) => void;
}

/** Moves a card without dragging it. */
export function CardMove({ card, columnId, onMove }: CardMoveProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const { board } = useWork();
  const popover = `move-${card.id}`;
  const open = useStore(uiStore).popover === popover;
  return (
    <>
      <span ref={anchor} className={open ? "cmv on" : "cmv"}>
        <IconButton
          icon="more"
          size={16}
          label={`Move ${card.name}`}
          tip="Move it, or drag the card"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => togglePopover(popover)}
        />
      </span>
      <Popover id={popover} anchor={anchor} align="end" label={`Move ${card.name}`}>
        <small className="pmh">Move {card.name} to</small>
        {board.map((column, index) => (
          <button
            key={column.id}
            type="button"
            aria-current={column.id === columnId}
            onClick={() => {
              closePopover();
              if (column.id !== columnId) onMove(column.id);
            }}
          >
            <i className={`cdt s${board.length - 1 - index}`} />
            {column.name}
            {column.id === columnId ? <Icon name="check" size={15} /> : null}
          </button>
        ))}
      </Popover>
    </>
  );
}
