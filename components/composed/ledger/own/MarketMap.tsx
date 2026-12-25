"use client";

import { Fragment } from "react";

import { useRouter } from "next/navigation";

import { startedLately } from "@/lib/ledger/list-rows";
import { listHref } from "@/lib/ledger/own-links";
import { layoutMarket, sizeOf } from "@/lib/ledger/own-market";
import type { MarketPart } from "@/lib/ledger/own-market";
import { openPanel } from "@/lib/ledger/ui-store";

import { useWork } from "../shell/use-work";
import { ItemMark } from "../ui/ItemMark";

interface MarketMapProps {
  parts: MarketPart[];
  by: number;
  picked: string;
  onPick: (name: string) => void;
}

/** A part with twice the number takes about twice the room. Small parts keep room for their names. */
export function MarketMap({ parts, by, picked, onPick }: MarketMapProps) {
  const router = useRouter();
  const { items } = useWork();
  const columns = layoutMarket(parts, by);
  const move = (event: React.KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const boxes = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-part]")];
    const now = boxes.findIndex((box) => box === document.activeElement);
    if (!step || now < 0) return;
    event.preventDefault();
    const next = boxes[(now + step + boxes.length) % boxes.length];
    next?.focus();
    next?.click();
  };
  const box = (part: MarketPart) => {
    const mine = items.filter((item) => item.fit === part.name);
    const groups = [
      { label: "New, on your list", items: mine.filter(startedLately) },
      { label: "You know", items: mine.filter((item) => !startedLately(item)) },
    ].filter((group) => group.items.length > 0);
    return (
      <div
        key={part.name}
        className={`tmb gw-${part.growth} ${part.name === picked ? "on" : ""}`}
        style={{ flexGrow: Math.max(sizeOf(part, by).value, 1) }}
      >
        <button
          type="button"
          data-part={part.name}
          aria-pressed={part.name === picked}
          onClick={() => onPick(part.name)}
        >
          <b>{part.name}</b>
          <span>{sizeOf(part, by).text}</span>
        </button>
        <div>
          {groups.map((group) => (
            <Fragment key={group.label}>
              <small className="tmk">{group.label}</small>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="tmc"
                  onClick={() => openPanel("item", String(item.index))}
                >
                  <ItemMark name={item.name} size={20} />
                  {item.name}
                </button>
              ))}
            </Fragment>
          ))}
          {mine.length > 0 ? (
            <button
              type="button"
              className="tmm"
              aria-label={`Open your list of ${part.name.toLowerCase()}`}
              onClick={() => router.push(listHref("map", part.name))}
            >
              Open the list
            </button>
          ) : null}
        </div>
      </div>
    );
  };
  return (
    <div className="tm tmf" role="group" aria-label="Market map" onKeyDown={move}>
      {columns.map((column) => (
        <div
          key={column.parts[0]?.name}
          className="tmq"
          style={{ flexGrow: Math.max(column.size, 1) }}
        >
          {column.parts.map(box)}
        </div>
      ))}
    </div>
  );
}
