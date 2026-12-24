"use client";

import { useRef, useState } from "react";

import { allColumns, shownColumns } from "@/lib/ledger/list-columns";
import { quickFilters } from "@/lib/ledger/list-filter";
import { sortNames, viewTabs } from "@/lib/ledger/list-rows";
import { listViews } from "@/lib/ledger/list-view";
import type { ListView } from "@/lib/ledger/list-view";
import { closePopover, openPanel, togglePopover } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Popover } from "../ui/Popover";

interface ListToolsProps {
  word: string;
  onWord: (word: string) => void;
}

/** Tabs, search, filters, order and columns above the table. */
export function ListTools({ word, onWord }: ListToolsProps) {
  const { pipeline, info } = usePipeline();
  const { items } = useWork();
  const list = useStore(listViews.of(pipeline));
  const [searching, setSearching] = useState(false);
  const sort = useRef<HTMLButtonElement>(null);
  const cols = useRef<HTMLButtonElement>(null);
  const change = (next: Partial<ListView>) =>
    listViews.change(pipeline, (view) => ({ ...view, ...next }));
  const shown = shownColumns(pipeline, list.columns).map((column) => column.id);
  const tabs = viewTabs(pipeline, items);
  const field = searching || Boolean(word);

  const moveTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const at = tabs.findIndex((tab) => tab.name === list.view);
    const next = (at + step + tabs.length) % tabs.length;
    change({ view: tabs[next]?.name ?? list.view });
    const button = event.currentTarget.children[next];
    if (button instanceof HTMLElement) button.focus();
  };

  return (
    <div className="lt">
      <div className="vws" role="tablist" aria-label="Show" onKeyDown={moveTab}>
        {tabs.map((tab) => (
          <button
            key={tab.name}
            type="button"
            role="tab"
            aria-selected={tab.name === list.view}
            tabIndex={tab.name === list.view ? 0 : -1}
            onClick={() => change({ view: tab.name })}
          >
            {tab.name}
            <em>{tab.count}</em>
          </button>
        ))}
      </div>
      <span className="gx" />
      {field ? (
        <div className="lsr">
          <Icon name="search" size={15} />
          <input
            type="search"
            autoFocus={searching}
            aria-label={`Search in your ${info.unit}`}
            placeholder={`Search your ${info.unit}`}
            value={word}
            onChange={(event) => onWord(event.target.value)}
            onBlur={() => setSearching(false)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              onWord("");
              setSearching(false);
            }}
          />
          {word ? (
            <IconButton icon="x" label="Clear the search" onClick={() => onWord("")} />
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          className="b s ic"
          aria-label={`Search in your ${info.unit}`}
          data-tip={`Search in your ${info.unit}`}
          onClick={() => setSearching(true)}
        >
          <Icon name="search" size={15} />
        </button>
      )}
      {quickFilters(pipeline, items, list.off).map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={filter.on ? "b s flon" : "b s"}
          aria-haspopup="dialog"
          onClick={() => openPanel("filt", filter.id)}
        >
          {filter.label}
          <Icon name="down" size={13} />
        </button>
      ))}
      <button
        type="button"
        className="b s"
        ref={sort}
        aria-haspopup="dialog"
        aria-label={`Order: ${list.sort}`}
        onClick={() => togglePopover("sort")}
      >
        <Icon name="sort" size={15} />
        <span className="srl">{list.sort}</span>
      </button>
      <Popover id="sort" anchor={sort} align="end" label="Order">
        {sortNames(pipeline).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === list.sort}
            onClick={() => {
              change({ sort: name });
              closePopover();
            }}
          >
            {name}
            {name === list.sort ? <Icon name="check" size={15} /> : null}
          </button>
        ))}
      </Popover>
      <button
        type="button"
        className="b s ic"
        ref={cols}
        aria-haspopup="dialog"
        aria-label="Choose columns"
        data-tip="Choose columns"
        onClick={() => togglePopover("cols")}
      >
        <Icon name="cols" size={15} />
      </button>
      <Popover id="cols" anchor={cols} align="end" label="Columns">
        <small className="pmh">Columns</small>
        {allColumns(pipeline).map((column) => {
          const on = shown.includes(column.id);
          const locked = column.id === "name";
          return (
            <button
              key={column.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              disabled={locked}
              onClick={() =>
                change({
                  columns: list.columns.includes(column.id)
                    ? list.columns.filter((id) => id !== column.id)
                    : [...list.columns, column.id],
                })
              }
            >
              <span className={on ? "cb on" : "cb"}>
                {on ? <Icon name="check" size={12} /> : null}
              </span>
              {column.name}
              {locked ? <small>Always shown</small> : null}
            </button>
          );
        })}
      </Popover>
    </div>
  );
}
