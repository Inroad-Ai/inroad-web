"use client";

import { ListTools } from "@/components/ui/ListTools";
import { Tabs } from "@/components/ui/Tabs";
import { FIND_BOX_MIN, type MeetFilters, type MeetStatus } from "@/lib/data/meet-people-view";

import { MeetFilterSelects } from "./MeetFilterSelects";
import { MeetFilterSheet } from "./MeetFilterSheet";

const TABS: { id: MeetStatus; label: string }[] = [
  { id: "to_contact", label: "Write to these" },
  { id: "waiting", label: "Waiting for them" },
  { id: "talking", label: "Talking" },
  { id: "all", label: "All" },
  { id: "not_relevant", label: "Not relevant" },
];

/** The tabs, then one row to find, narrow and order the list. */
export function MeetToolbar({
  filters,
  onChange,
  counts,
  places,
  industries,
  reasons,
  total,
  found,
}: {
  filters: MeetFilters;
  onChange: (filters: MeetFilters) => void;
  counts: Record<MeetStatus, number>;
  places: string[];
  industries: string[];
  reasons: { id: string; label: string }[];
  /** People in the tab being looked at, which decides if a find box is worth it. */
  total: number;
  /** People left once the filters are on. */
  found: number;
}) {
  const set = (patch: Partial<MeetFilters>) => onChange({ ...filters, ...patch });
  const tabs = TABS.filter(
    (tab) => tab.id !== "not_relevant" || counts.not_relevant || filters.status === tab.id,
  ).map((tab) => ({ ...tab, count: counts[tab.id] }));
  const choices = { filters, onChange, places, industries, reasons };

  return (
    <div className="grid grid-cols-1 min-w-0 gap-3">
      <div className="min-w-0 max-w-full">
        <Tabs
          items={tabs}
          activeId={filters.status}
          onChange={(id) => set({ status: id as MeetStatus })}
        />
      </div>
      <ListTools
        find={
          total >= FIND_BOX_MIN || filters.query
            ? {
                label: "Search names, companies or places",
                value: filters.query,
                onChange: (query) => set({ query }),
              }
            : undefined
        }
        onClear={
          filters.query || filters.place || filters.industry || filters.reason
            ? () => set({ query: "", place: "", industry: "", reason: "" })
            : undefined
        }
      >
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <MeetFilterSelects {...choices} />
        </div>
        <div className="sm:hidden">
          <MeetFilterSheet {...choices} found={found} />
        </div>
      </ListTools>
    </div>
  );
}
