"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Select } from "@/components/ui/Select";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import {
  activeFilters,
  NO_FILTERS,
  type MeetFilters,
  type MeetSort,
  type MeetSourceFilter,
  type MeetStatus,
} from "@/lib/data/meet-people-view";

function ToggleChip({
  on,
  onToggle,
  children,
}: {
  on: boolean;
  onToggle: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`h-9 rounded-full border px-3.5 text-sm transition duration-fast ease-standard ${
        on
          ? "border-ink bg-ink text-on-ink"
          : "border-line-strong bg-surface text-ink-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/** The search bar, the status tabs and the filters above a list of people. */
export function MeetToolbar({
  filters,
  onChange,
  counts,
  shown,
}: {
  filters: MeetFilters;
  onChange: (next: MeetFilters) => void;
  counts: Record<MeetStatus, number>;
  shown: number;
}) {
  const set = (patch: Partial<MeetFilters>) => onChange({ ...filters, ...patch });
  const tabs: TabItem[] = [
    { id: "all", label: "Everyone", count: counts.all },
    { id: "to_contact", label: "To contact", count: counts.to_contact },
    { id: "in_touch", label: "In touch", count: counts.in_touch },
    { id: "not_relevant", label: "Not relevant", count: counts.not_relevant },
  ];
  const on = activeFilters(filters);
  return (
    <div className="grid gap-4">
      <Tabs
        variant="underline"
        items={tabs}
        activeId={filters.status}
        onChange={(id) => set({ status: id as MeetStatus })}
      />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[16rem] flex-1">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"
          >
            <Ic n="search" size="s" />
          </span>
          <Input
            type="search"
            aria-label="Search people"
            placeholder="Search by name, role, company or place"
            className="pl-10"
            value={filters.query}
            onChange={(event) => set({ query: event.target.value })}
          />
        </div>
        <Select
          aria-label="Sort people"
          value={filters.sort}
          onChange={(event) => set({ sort: event.target.value as MeetSort })}
        >
          <option value="fit">Best match first</option>
          <option value="newest">Newest first</option>
          <option value="name">Name, A to Z</option>
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="Match strength"
          value={filters.fit}
          onChange={(event) => set({ fit: event.target.value as MeetFilters["fit"] })}
        >
          <option value="all">Any match</option>
          <option value="good">Good or strong</option>
          <option value="strong">Strong only</option>
        </Select>
        <Select
          aria-label="Where they were found"
          value={filters.source}
          onChange={(event) => set({ source: event.target.value as MeetSourceFilter })}
        >
          <option value="all">Web and GitHub</option>
          <option value="web">Web pages</option>
          <option value="github">GitHub</option>
        </Select>
        <ToggleChip on={filters.withEmail} onToggle={() => set({ withEmail: !filters.withEmail })}>
          Has an email
        </ToggleChip>
        <ToggleChip on={filters.onlyNew} onToggle={() => set({ onlyNew: !filters.onlyNew })}>
          New this search
        </ToggleChip>
        {on ? (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => onChange({ ...NO_FILTERS, sort: filters.sort })}
          >
            Clear filters
          </Button>
        ) : null}
        <p className="ml-auto text-sm text-ink-muted" role="status">
          {shown} {shown === 1 ? "person" : "people"}
        </p>
      </div>
    </div>
  );
}
