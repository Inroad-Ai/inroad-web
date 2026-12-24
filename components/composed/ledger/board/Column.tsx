"use client";

import { Fragment, useState } from "react";

import type { BoardColumn } from "@/lib/ledger/types";
import { BOARD_COPY, FIRST_CARDS, hintFor } from "@/lib/ledger/work-board";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";

import { Card } from "./Card";
import { ColumnHint } from "./ColumnHint";
import type { BoardDrag } from "./use-board-drag";

interface ColumnProps {
  column: BoardColumn;
  index: number;
  drag: BoardDrag;
}

export function Column({ column, index, drag }: ColumnProps) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const [all, setAll] = useState(false);
  const { cards } = column;
  const extra = cards.length - FIRST_CARDS;
  const shown = all ? cards : cards.slice(0, FIRST_CARDS);
  const hint = hintFor(pipeline, work, column.id);
  const next = BOARD_COPY[pipeline].next[index];
  const line = drag.over?.column === column.id ? drag.over.at : -1;
  const others = shown.filter((card) => card.id !== drag.card);
  return (
    <section
      className={line < 0 ? "col" : "col drp"}
      aria-labelledby={`column-${column.id}`}
      onDragOver={(event) => drag.hover(event, column.id)}
      onDragLeave={drag.leave}
      onDrop={(event) => drag.drop(event, column.id)}
    >
      <header>
        <i className={`cdt s${work.board.length - 1 - index}`} />
        <h2 id={`column-${column.id}`}>{column.name}</h2>
        <em>{cards.length}</em>
        <small>{column.sub}</small>
      </header>
      {shown.map((card) => (
        <Fragment key={card.id}>
          {line >= 0 && others[line]?.id === card.id ? <span className="dln" /> : null}
          <Card
            card={card}
            columnId={column.id}
            dragged={drag.card === card.id}
            onDrag={drag.start}
            onDragEnd={drag.end}
            onMove={(target) => drag.move(card.id, target)}
          />
        </Fragment>
      ))}
      {line >= others.length ? <span className="dln" /> : null}
      {extra > 0 ? (
        <button type="button" className="mor" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `${extra} more`}
        </button>
      ) : null}
      {cards.length === 0 ? <p className="cno">Nothing here now</p> : null}
      {hint ? <ColumnHint hint={hint} /> : null}
      {next ? <p className="nxs">{next}</p> : null}
    </section>
  );
}
