"use client";

import { ListTools } from "@/components/ui/ListTools";
import type { ExploreCompany } from "@/lib/data/explore";
import {
  ANY_PART,
  COMPANY_SORTS,
  filterCompanies,
  NO_FILTERS,
  partsOf,
  TEAM_FILTERS,
  viewCounts,
  type CompanyFilters,
  type CompanySort,
  type CompanyView,
  type IsWatched,
  type TeamFilter,
} from "@/lib/explore/company-list";
import { ANY, counted, shownFilters, valueFilter } from "@/lib/explore/lists";

/** Search, the filters this market has values for, and the order. */
export function MarketCompanyFilters({
  companies,
  known,
  shown,
  filters,
  sort,
  onFilter,
  onSort,
  onClear,
}: {
  companies: readonly ExploreCompany[];
  known: { year: number; isWatched: IsWatched };
  /** How many pass, for the button that closes the filters on a phone. */
  shown: number;
  filters: CompanyFilters;
  sort: CompanySort;
  onFilter: (next: Partial<CompanyFilters>) => void;
  onSort: (next: CompanySort) => void;
  /** Given only while something narrows the list. */
  onClear?: () => void;
}) {
  const views = viewCounts(companies, known);
  const passing = (some: Partial<CompanyFilters>) =>
    filterCompanies(companies, { ...NO_FILTERS, ...some }, known).length;
  const teams = TEAM_FILTERS.filter((t) => t.id !== NO_FILTERS.team);
  return (
    <ListTools
      find={{
        label: "Search by name or country",
        value: filters.query,
        onChange: (query) => onFilter({ query }),
      }}
      filters={[
        ...shownFilters([
          valueFilter({
            id: "view",
            label: "Which ones",
            all: "All companies",
            value: filters.view,
            choices: [
              { id: "watch", label: "You watch", count: views.watch ?? 0 },
              { id: "new", label: "New this year", count: views.new ?? 0 },
              { id: "raised", label: "Raised money", count: views.raised ?? 0 },
            ],
            onChange: (id) => onFilter({ view: id as CompanyView }),
          }),
          valueFilter({
            id: "part",
            label: "Part of the market",
            all: "All parts",
            value: filters.part === ANY_PART ? ANY : filters.part,
            choices: partsOf(companies).map((part) => ({
              id: part,
              label: part,
              count: passing({ part }),
            })),
            onChange: (id) => onFilter({ part: id === ANY ? ANY_PART : id }),
          }),
          valueFilter({
            id: "team",
            label: "Team size",
            all: "Any size",
            value: filters.team === NO_FILTERS.team ? ANY : filters.team,
            choices: teams.map((t) => ({ ...t, count: passing({ team: t.id }) })),
            onChange: (id) => onFilter({ team: id === ANY ? NO_FILTERS.team : (id as TeamFilter) }),
          }),
        ]),
        {
          id: "order",
          label: "Order",
          value: sort,
          options: COMPANY_SORTS,
          onChange: (id: string) => onSort(id as CompanySort),
          isOrder: true,
        },
      ]}
      panel={{ result: `Show ${counted(shown, "company", "companies")}` }}
      onClear={onClear}
    />
  );
}
