"use client";

import { Input } from "@/components/ui/Input";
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

/** The tabs on the left, then place, reason and order. */
export function MeetToolbar({
  filters,
  onChange,
  counts,
  places,
  reasons,
  total,
  found,
}: {
  filters: MeetFilters;
  onChange: (filters: MeetFilters) => void;
  counts: Record<MeetStatus, number>;
  places: string[];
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
  const choices = { filters, onChange, places, reasons };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="min-w-0 max-w-full max-sm:w-full">
        <Tabs
          items={tabs}
          activeId={filters.status}
          onChange={(id) => set({ status: id as MeetStatus })}
        />
      </div>
      <div className="flex min-w-0 items-center gap-2 max-sm:w-full sm:ml-auto sm:flex-wrap">
        {total >= FIND_BOX_MIN ? (
          <Input
            type="search"
            enterKeyHint="search"
            aria-label="Find in this list"
            placeholder="Find in this list"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
          />
        ) : null}
        <div className="hidden flex-wrap items-center gap-2 sm:flex">
          <MeetFilterSelects {...choices} />
        </div>
        <div className="sm:hidden">
          <MeetFilterSheet {...choices} found={found} />
        </div>
      </div>
    </div>
  );
}
