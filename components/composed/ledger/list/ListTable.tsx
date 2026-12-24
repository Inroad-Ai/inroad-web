"use client";

import type { KeyboardEvent, MouseEvent } from "react";

import type { ListColumn } from "@/lib/ledger/list-columns";
import type { Item } from "@/lib/ledger/types";
import { openPanel, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { Icon } from "../ui/Icon";
import { Info } from "../ui/Info";

import { ListCell } from "./ListCell";

interface ListTableProps {
  columns: ListColumn[];
  rows: Item[];
  picked: number[];
  onPick: (picked: number[]) => void;
}

const inControl = (target: EventTarget, row: Element) => {
  const control = target instanceof Element ? target.closest("button, a, input") : null;
  return Boolean(control && row.contains(control));
};

export function ListTable({ columns, rows, picked, onPick }: ListTableProps) {
  const { pipeline } = usePipeline();
  const panel = useStore(uiStore).panel;
  const allPicked = rows.length > 0 && rows.every((row) => picked.includes(row.index));
  const toggle = (index: number) =>
    onPick(picked.includes(index) ? picked.filter((entry) => entry !== index) : [...picked, index]);
  const open = (item: Item) => openPanel("item", String(item.index));

  const onRowClick = (event: MouseEvent<HTMLTableRowElement>, item: Item) => {
    // React sends clicks in the popovers of a cell through the row as well.
    const inRow = event.target instanceof Node && event.currentTarget.contains(event.target);
    const inLayer = event.target instanceof Element && event.target.closest(".popw, .ovt");
    if (inRow && !inLayer && !inControl(event.target, event.currentTarget)) open(item);
  };
  const onRowKey = (event: KeyboardEvent<HTMLTableRowElement>, item: Item) => {
    if (event.target !== event.currentTarget) return;
    const go = { ArrowDown: "nextElementSibling", ArrowUp: "previousElementSibling" } as const;
    if (event.key === "Enter") open(item);
    else if (event.key === " ") toggle(item.index);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const next = event.currentTarget[go[event.key]];
      if (next instanceof HTMLElement) next.focus();
    } else return;
    event.preventDefault();
  };

  return (
    <div className="tw2">
      <table className={`t2 ${pipeline}`}>
        <colgroup>
          <col style={{ width: 38 }} />
          {columns.map((column) => (
            <col key={column.id} style={{ width: `${column.width}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">
              <button
                type="button"
                className={allPicked ? "cb on" : "cb"}
                aria-label={allPicked ? "Pick none" : "Pick all"}
                aria-pressed={allPicked}
                onClick={() => onPick(allPicked ? [] : rows.map((row) => row.index))}
              >
                <Icon name="check" size={12} />
              </button>
            </th>
            {columns.map((column) => (
              <th key={column.id} scope="col">
                {column.name}
                {column.tip ? <Info text={column.tip} /> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const on = picked.includes(item.index);
            const current = panel?.name === "item" && panel.arg === String(item.index);
            return (
              <tr
                key={item.index}
                data-a="item"
                tabIndex={0}
                aria-label={`${item.name}. Enter opens it, space picks it`}
                className={on ? "pk" : current ? "cur" : undefined}
                onClick={(event) => onRowClick(event, item)}
                onKeyDown={(event) => onRowKey(event, item)}
              >
                <td>
                  <button
                    type="button"
                    className={on ? "cb on" : "cb"}
                    aria-label={`Pick ${item.name}`}
                    aria-pressed={on}
                    onClick={() => toggle(item.index)}
                  >
                    <Icon name="check" size={12} />
                  </button>
                </td>
                {columns.map((column) => (
                  <td key={column.id} data-name={column.name}>
                    <ListCell column={column.id} item={item} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
