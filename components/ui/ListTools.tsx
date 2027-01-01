"use client";

import { useState, type ReactNode } from "react";

import { Button } from "./Button";
import { FilterPanel } from "./FilterPanel";
import { Input } from "./Input";
import { Ic } from "./kit";
import { Select } from "./Select";
import { Tabs } from "./Tabs";

export interface ListFilter {
  id: string;
  /** Names the filter for screen readers, and in the filter panel for everyone. */
  label: string;
  value: string;
  /** The first one is "everything", and is what the filter is when it is off. */
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
  disabled?: boolean;
  /** An order narrows nothing, so it does not count as a filter that is on. */
  isOrder?: boolean;
}

export interface ListFilterPanel {
  /** What stays, for the button that closes it: "Show 12 companies". */
  result: string;
  /** How many of the ticks in it are taken away. */
  active?: number;
  /** Ticks (`TickGroup`), which no bar has room for. */
  children?: ReactNode;
}

export type ListView = "list" | "table";

const isOn = (filter: ListFilter): boolean =>
  !filter.isOrder && filter.value !== (filter.options[0]?.id ?? "");

/** The bar above any long list: find, filters, a way to clear them, and list or table. With a
 * `panel`, a phone keeps the search box and has the filters behind one button. */
export function ListTools({
  find,
  filters = [],
  panel,
  onClear,
  view,
  onView,
  children,
}: {
  /** Leave out where the list is too short to need it. */
  find?: { label: string; value: string; onChange: (value: string) => void };
  filters?: ListFilter[];
  panel?: ListFilterPanel;
  /** Given only while something narrows the list. */
  onClear?: () => void;
  view?: ListView;
  onView?: (view: ListView) => void;
  /** Extra controls, such as an order. */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ticks = panel?.active ?? 0;
  const all = ticks + filters.filter(isOn).length;
  const words = (label: string, count: number) => (count ? `${label} (${count})` : label);
  return (
    <div role="search" className="flex flex-wrap items-center gap-2">
      {find ? (
        <div className={`relative min-w-0 flex-1 sm:max-w-sm ${panel ? "basis-40" : "basis-56"}`}>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-muted"
          >
            <Ic n="search" size="s" />
          </span>
          <Input
            type="search"
            className="!pl-9"
            aria-label={find.label}
            placeholder={find.label}
            maxLength={100}
            value={find.value}
            onChange={(event) => find.onChange(event.target.value)}
          />
        </div>
      ) : null}
      {filters.map((filter) => (
        <Select
          key={filter.id}
          aria-label={filter.label}
          className={`min-w-0 max-w-full ${
            panel ? "max-w-48 max-lg:hidden" : "max-sm:grow max-sm:basis-36"
          }`}
          value={filter.value}
          disabled={filter.disabled}
          onChange={(event) => filter.onChange(event.target.value)}
        >
          {filter.options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </Select>
      ))}
      {children}
      {panel && (filters.length || panel.children) ? (
        <Button
          size="sm"
          variant="quiet"
          className={panel.children ? "" : "lg:hidden"}
          icon={<Ic n="sliders" />}
          onClick={() => setOpen(true)}
        >
          <span className="lg:hidden">{words("Filters", all)}</span>
          <span className="max-lg:hidden">{words("More filters", ticks)}</span>
        </Button>
      ) : null}
      {onClear ? (
        <Button
          size="sm"
          variant="ghost"
          className={panel ? "max-lg:hidden" : ""}
          onClick={onClear}
        >
          Clear filters
        </Button>
      ) : null}
      {view && onView ? (
        <div className="ml-auto max-sm:hidden">
          <Tabs
            items={[
              { id: "list", label: "List" },
              { id: "table", label: "Table" },
            ]}
            activeId={view}
            onChange={(id) => onView(id as ListView)}
          />
        </div>
      ) : null}
      {panel && open ? (
        <FilterPanel
          filters={filters}
          result={panel.result}
          onClear={onClear}
          onClose={() => setOpen(false)}
        >
          {panel.children}
        </FilterPanel>
      ) : null}
    </div>
  );
}
