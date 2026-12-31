"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  ANY_PART,
  COMPANY_SORTS,
  TEAM_FILTERS,
  type CompanyFilters,
  type CompanySort,
  type TeamFilter,
} from "@/lib/explore/company-list";

export function MarketCompanyFilters({
  parts,
  filters,
  sort,
  onFilter,
  onSort,
}: {
  parts: readonly string[];
  filters: CompanyFilters;
  sort: CompanySort;
  onFilter: (next: Partial<CompanyFilters>) => void;
  onSort: (next: CompanySort) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <Input
        type="search"
        className="max-w-xs max-sm:max-w-full"
        value={filters.query}
        onChange={(event) => onFilter({ query: event.target.value })}
        placeholder="Search by name or country"
        aria-label="Search companies"
      />
      <Select
        aria-label="Part of the market"
        value={filters.part}
        onChange={(event) => onFilter({ part: event.target.value })}
      >
        <option value={ANY_PART}>All parts</option>
        {parts.map((part) => (
          <option key={part}>{part}</option>
        ))}
      </Select>
      <Select
        aria-label="Team size"
        value={filters.team}
        onChange={(event) => onFilter({ team: event.target.value as TeamFilter })}
      >
        {TEAM_FILTERS.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Order"
        value={sort}
        onChange={(event) => onSort(event.target.value as CompanySort)}
      >
        {COMPANY_SORTS.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  );
}
