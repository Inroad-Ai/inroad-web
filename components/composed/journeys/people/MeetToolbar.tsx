"use client";

import { ListTools, type ListFilter } from "@/components/ui/ListTools";
import { Tabs } from "@/components/ui/Tabs";
import { SORTS } from "@/lib/data/meet-list";
import type { MeetFilters, MeetSort, MeetStatus } from "@/lib/data/meet-people-view";

const TABS: { id: MeetStatus; label: string }[] = [
  { id: "to_contact", label: "Write to these" },
  { id: "waiting", label: "Waiting for them" },
  { id: "talking", label: "Talking" },
  { id: "all", label: "All" },
  { id: "not_relevant", label: "Not relevant" },
];

/** The tabs, then one bar to find, narrow and order the list. */
export function MeetToolbar({
  filters,
  onChange,
  counts,
  places,
  industries,
  reasons,
  found,
  long,
}: {
  filters: MeetFilters;
  onChange: (filters: MeetFilters) => void;
  counts: Record<MeetStatus, number>;
  places: string[];
  industries: string[];
  reasons: { id: string; label: string }[];
  /** People left once the filters are on. */
  found: number;
  /** Enough people to need a search bar and filters. */
  long: boolean;
}) {
  const set = (patch: Partial<MeetFilters>) => onChange({ ...filters, ...patch });
  const tabs = TABS.filter(
    (tab) => tab.id !== "not_relevant" || counts.not_relevant || filters.status === tab.id,
  ).map((tab) => ({ ...tab, count: counts[tab.id] }));
  const narrowed = Boolean(filters.query || filters.place || filters.industry || filters.reason);

  /** A filter nobody has a value for has nothing to choose, so it is left out. */
  const choice = (
    id: "place" | "industry" | "reason",
    label: string,
    any: string,
    options: ListFilter["options"],
  ): ListFilter[] =>
    options.length
      ? [
          {
            id,
            label,
            value: filters[id],
            options: [{ id: "", label: any }, ...options],
            onChange: (value) => set({ [id]: value }),
          },
        ]
      : [];
  const named = (names: string[]) => names.map((name) => ({ id: name, label: name }));

  return (
    <div className="grid grid-cols-1 min-w-0 gap-3">
      <div className="min-w-0 max-w-full">
        <Tabs
          items={tabs}
          activeId={filters.status}
          onChange={(id) => set({ status: id as MeetStatus })}
        />
      </div>
      {long || narrowed ? (
        <ListTools
          find={{
            label: "Search names, companies or places",
            value: filters.query,
            onChange: (query) => set({ query }),
          }}
          filters={[
            ...choice("place", "Place", "Anywhere", named(places)),
            ...choice("industry", "Industry", "Any industry", named(industries)),
            ...choice("reason", "Reason", "Any reason", reasons),
            {
              id: "sort",
              label: "Order",
              value: filters.sort,
              options: SORTS.map(({ id, label }) => ({ id, label })),
              onChange: (id) => set({ sort: id as MeetSort }),
              isOrder: true,
            },
          ]}
          panel={{
            result: found ? `Show ${found} ${found === 1 ? "person" : "people"}` : "Nobody matches",
          }}
          onClear={
            narrowed ? () => set({ query: "", place: "", industry: "", reason: "" }) : undefined
          }
        />
      ) : null}
    </div>
  );
}
