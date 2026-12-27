"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Select } from "@/components/ui/Select";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import {
  FIND_BOX_MIN,
  activeFilters,
  NO_FILTERS,
  type MeetFacets,
  type MeetFilters,
  type MeetSort,
  type MeetStatus,
} from "@/lib/data/meet-people-view";

function ToggleChip({
  on,
  onToggle,
  count,
  children,
}: {
  on: boolean;
  onToggle: () => void;
  count?: number;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`h-9 rounded-md border px-3.5 text-sm transition duration-fast ease-standard ${
        on
          ? "border-accent-line bg-accent-subtle text-accent"
          : "border-line-strong bg-surface text-ink-muted hover:text-ink"
      }`}
    >
      {children}
      {count != null ? <span className="ml-1.5 tabular-nums opacity-70">{count}</span> : null}
    </button>
  );
}

/** The status tabs and filters above a list of people. The filters are made from
 * what is in the list; there is no free search of the web here. A box to find a
 * name appears only once the list is long. */
export function MeetToolbar({
  filters,
  onChange,
  counts,
  facets,
  total,
  shown,
}: {
  filters: MeetFilters;
  onChange: (next: MeetFilters) => void;
  counts: Record<MeetStatus, number>;
  facets: MeetFacets;
  total: number;
  shown: number;
}) {
  const set = (patch: Partial<MeetFilters>) => onChange({ ...filters, ...patch });
  const tabs: TabItem[] = [
    { id: "to_contact", label: "Write to these", count: counts.to_contact },
    { id: "in_touch", label: "In touch", count: counts.in_touch },
    { id: "not_relevant", label: "Not relevant", count: counts.not_relevant },
    { id: "all", label: "All", count: counts.all },
  ];
  const on = activeFilters(filters);
  const bothSources = facets.web > 0 && facets.github > 0;
  return (
    <div className="grid gap-4">
      <Tabs
        variant="underline"
        items={tabs}
        activeId={filters.status}
        onChange={(id) => set({ status: id as MeetStatus })}
      />
      <div className="flex flex-wrap items-center gap-2">
        {facets.strong > 0 ? (
          <ToggleChip
            on={filters.fit === "strong"}
            count={facets.strong}
            onToggle={() => set({ fit: filters.fit === "strong" ? "all" : "strong" })}
          >
            Strong matches
          </ToggleChip>
        ) : null}
        {facets.withEmail > 0 ? (
          <ToggleChip
            on={filters.withEmail}
            count={facets.withEmail}
            onToggle={() => set({ withEmail: !filters.withEmail })}
          >
            Has an email
          </ToggleChip>
        ) : null}
        {facets.fresh > 0 ? (
          <ToggleChip
            on={filters.onlyNew}
            count={facets.fresh}
            onToggle={() => set({ onlyNew: !filters.onlyNew })}
          >
            New this search
          </ToggleChip>
        ) : null}
        {facets.openToTalk > 0 ? (
          <ToggleChip
            on={filters.openToTalk}
            count={facets.openToTalk}
            onToggle={() => set({ openToTalk: !filters.openToTalk })}
          >
            Says they are open to talk
          </ToggleChip>
        ) : null}
        {bothSources ? (
          <>
            <ToggleChip
              on={filters.source === "web"}
              count={facets.web}
              onToggle={() => set({ source: filters.source === "web" ? "all" : "web" })}
            >
              From the web
            </ToggleChip>
            <ToggleChip
              on={filters.source === "github"}
              count={facets.github}
              onToggle={() => set({ source: filters.source === "github" ? "all" : "github" })}
            >
              From GitHub
            </ToggleChip>
          </>
        ) : null}
        {facets.places.length > 1 ? (
          <Select
            aria-label="Place"
            value={filters.place}
            onChange={(event) => set({ place: event.target.value })}
          >
            <option value="">Any place</option>
            {facets.places.map((place) => (
              <option key={place.name} value={place.name}>
                {place.name} ({place.count})
              </option>
            ))}
          </Select>
        ) : null}
        <Select
          aria-label="Sort people"
          value={filters.sort}
          onChange={(event) => set({ sort: event.target.value as MeetSort })}
        >
          <option value="fit">Best match first</option>
          <option value="open">Open to talk first</option>
          <option value="newest">Newest first</option>
          <option value="name">Name, A to Z</option>
        </Select>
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
          {shown === total
            ? `${total} ${total === 1 ? "person" : "people"}`
            : `Showing ${shown} of ${total}`}
        </p>
      </div>
      {total >= FIND_BOX_MIN ? (
        <div className="relative max-w-md">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint"
          >
            <Ic n="search" size="s" />
          </span>
          <Input
            type="search"
            aria-label="Find a person in this list"
            placeholder="Find a person in this list"
            className="pl-10"
            value={filters.query}
            onChange={(event) => set({ query: event.target.value })}
          />
        </div>
      ) : null}
    </div>
  );
}
