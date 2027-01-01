import type { ReactNode } from "react";

import { ListTools, type ListFilter } from "@/components/ui/ListTools";
import { Tabs } from "@/components/ui/Tabs";
import {
  countFilters,
  NO_FILTERS,
  placesOf,
  STATUS_FILTER_LABEL,
  VIEW_LABEL,
  viewCounts,
  type CompanyFilters,
  type CompanyLead,
  type CompanySort,
  type CompanyView,
} from "@/lib/founder/companies";
import type { ContactFilter } from "@/lib/founder/leads";
import { needsTools } from "@/lib/list-page";

import { CompanyTicks } from "./CompanyTicks";

const VIEWS = Object.keys(VIEW_LABEL) as CompanyView[];
const STATUSES = Object.keys(STATUS_FILTER_LABEL) as ContactFilter[];
const MOST_PLACES = 40;
const ORDERS: { id: CompanySort; label: string }[] = [
  { id: "best", label: "Best match first" },
  { id: "newest", label: "Newest first" },
  { id: "ready", label: "Has an email first" },
];

/** Tabs, search, filters and order above the companies. A filter nobody could use, such as a
 * location when no company gives one, is left out. */
export function CompaniesTools({
  leads,
  shown,
  filters,
  onFilters,
  types,
  typeName,
  sort,
  onSort,
  sortLocked,
  searchPicker,
}: {
  leads: CompanyLead[];
  /** How many stay with the filters on. */
  shown: number;
  filters: CompanyFilters;
  onFilters: (next: CompanyFilters) => void;
  /** Customer type ids in the results, with how many companies each holds. */
  types: { id: string; customers: number }[];
  typeName: (id: string) => string;
  sort: CompanySort;
  onSort: (next: CompanySort) => void;
  /** A running search keeps its own order. */
  sortLocked: boolean;
  searchPicker?: ReactNode;
}) {
  const counts = viewCounts(leads);
  const { ticks, all } = countFilters(filters);
  const places = placesOf(leads);
  const set = (next: Partial<CompanyFilters>) => onFilters({ ...filters, ...next });
  const selects: ListFilter[] = [
    {
      id: "status",
      label: "How you can reach them",
      value: filters.status,
      options: STATUSES.map((id) => ({ id, label: STATUS_FILTER_LABEL[id] })),
      onChange: (id) => set({ status: id as ContactFilter }),
    },
    ...(types.length > 1 || filters.type !== "all"
      ? [
          {
            id: "campaign",
            label: "Campaign",
            value: filters.type,
            options: [
              { id: "all", label: "Any campaign" },
              ...types.map((type) => ({
                id: type.id,
                label: `${typeName(type.id)} (${type.customers})`,
              })),
            ],
            onChange: (id: string) => set({ type: id }),
          },
        ]
      : []),
    ...(places.length > 1
      ? [
          {
            id: "place",
            label: "Location",
            value: filters.place,
            options: [
              { id: "all", label: "Any location" },
              ...places.slice(0, MOST_PLACES).map((place) => ({ id: place, label: place })),
            ],
            onChange: (id: string) => set({ place: id }),
          },
        ]
      : []),
    {
      id: "order",
      label: "Order",
      value: sort,
      options: ORDERS,
      onChange: (id) => onSort(id as CompanySort),
      disabled: sortLocked,
      isOrder: true,
    },
  ];
  // A link from Campaigns or Home can narrow even a short list, so it must be possible to undo.
  if (!needsTools(leads.length) && !all && !filters.query && filters.view === "all") {
    return searchPicker;
  }
  return (
    <>
      <Tabs
        items={VIEWS.map((view) => ({
          id: view,
          label: VIEW_LABEL[view],
          count: counts[view] || undefined,
        }))}
        activeId={filters.view}
        phoneColumns={2}
        onChange={(id) => set({ view: id as CompanyView })}
      />
      <ListTools
        find={{
          label: "Search companies",
          value: filters.query,
          onChange: (query) => set({ query }),
        }}
        filters={selects}
        panel={{
          result: `Show ${shown} ${shown === 1 ? "company" : "companies"}`,
          active: ticks,
          children: (
            <>
              {searchPicker ? <div className="lg:hidden">{searchPicker}</div> : null}
              <CompanyTicks leads={leads} filters={filters} onFilters={onFilters} />
            </>
          ),
        }}
        onClear={
          all || filters.query ? () => onFilters({ ...NO_FILTERS, view: filters.view }) : undefined
        }
      >
        {searchPicker ? <div className="max-lg:hidden">{searchPicker}</div> : null}
      </ListTools>
    </>
  );
}
