"use client";

import type { ReactNode } from "react";

import { Button } from "./Button";
import { Input } from "./Input";
import { Ic } from "./kit";
import { Select } from "./Select";
import { Tabs } from "./Tabs";

export interface ListFilter {
  id: string;
  /** Names the filter for screen readers. */
  label: string;
  value: string;
  /** The first one is "everything", with an empty id. */
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}

export type ListView = "list" | "table";

/** The bar above any long list: find, filters, a way to clear them, and list or table. */
export function ListTools({
  find,
  filters = [],
  onClear,
  view,
  onView,
  children,
}: {
  /** Leave out where the list is too short to need it. */
  find?: { label: string; value: string; onChange: (value: string) => void };
  filters?: ListFilter[];
  /** Given only while something narrows the list. */
  onClear?: () => void;
  view?: ListView;
  onView?: (view: ListView) => void;
  /** Extra controls, such as an order. */
  children?: ReactNode;
}) {
  return (
    <div role="search" className="flex flex-wrap items-center gap-2">
      {find ? (
        <div className="relative min-w-0 flex-1 basis-56 max-sm:basis-full sm:max-w-sm">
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
          className="min-w-0 max-w-full max-sm:grow max-sm:basis-36"
          value={filter.value}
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
      {onClear ? (
        <Button size="sm" variant="ghost" onClick={onClear}>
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
    </div>
  );
}
