"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { SORTS } from "@/lib/data/meet-list";
import {
  FIND_BOX_MIN,
  type MeetFilters,
  type MeetSort,
  type MeetStatus,
} from "@/lib/data/meet-people-view";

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
}: {
  filters: MeetFilters;
  onChange: (filters: MeetFilters) => void;
  counts: Record<MeetStatus, number>;
  places: string[];
  reasons: { id: string; label: string }[];
  /** People in the tab being looked at, which decides if a find box is worth it. */
  total: number;
}) {
  const set = (patch: Partial<MeetFilters>) => onChange({ ...filters, ...patch });
  const tabs = TABS.filter(
    (tab) => tab.id !== "not_relevant" || counts.not_relevant || filters.status === tab.id,
  ).map((tab) => ({ ...tab, count: counts[tab.id] }));
  const select = "min-w-0 max-w-full max-sm:grow max-sm:basis-36 max-sm:[&_select]:h-11";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="min-w-0 max-w-full overflow-x-auto max-sm:w-full max-sm:[&_button]:h-11">
        <div className="w-max">
          <Tabs
            items={tabs}
            activeId={filters.status}
            onChange={(id) => set({ status: id as MeetStatus })}
          />
        </div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 max-sm:w-full sm:ml-auto">
        {total >= FIND_BOX_MIN ? (
          <Input
            type="search"
            aria-label="Find in this list"
            placeholder="Find in this list"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
          />
        ) : null}
        {places.length ? (
          <Select
            aria-label="Place"
            className={select}
            value={filters.place}
            onChange={(e) => set({ place: e.target.value })}
          >
            <option value="">Anywhere</option>
            {places.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </Select>
        ) : null}
        {reasons.length ? (
          <Select
            aria-label="Reason"
            className={select}
            value={filters.reason}
            onChange={(e) => set({ reason: e.target.value })}
          >
            <option value="">Any reason</option>
            {reasons.map((reason) => (
              <option key={reason.id} value={reason.id}>
                {reason.label}
              </option>
            ))}
          </Select>
        ) : null}
        <Select
          aria-label="Order"
          className={select}
          value={filters.sort}
          onChange={(e) => set({ sort: e.target.value as MeetSort })}
        >
          {SORTS.map((sort) => (
            <option key={sort.id} value={sort.id}>
              {sort.label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
