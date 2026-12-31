import type { ReactNode } from "react";

import { Select } from "@/components/ui/Select";
import {
  STATUS_FILTER_LABEL,
  type CompanyFilters,
  type CompanySort,
} from "@/lib/founder/companies";
import type { ContactFilter } from "@/lib/founder/leads";

const STATUSES = Object.keys(STATUS_FILTER_LABEL) as ContactFilter[];

export interface FilterSelectsProps {
  filters: CompanyFilters;
  onFilters: (next: CompanyFilters) => void;
  /** Customer type ids in the results, with how many companies each holds. */
  types: { id: string; customers: number }[];
  typeName: (id: string) => string;
  sort: CompanySort;
  onSort: (next: CompanySort) => void;
  /** A running search keeps its own order. */
  sortLocked: boolean;
}

/** With its words above it in the phone's sheet, by its name alone in the row of tools. */
function Labelled({
  label,
  stacked,
  children,
}: {
  label: string;
  stacked: boolean;
  children: ReactNode;
}) {
  if (!stacked) return children;
  return (
    <div className="grid gap-1.5">
      <span aria-hidden className="text-sm font-sans-semibold text-ink">
        {label}
      </span>
      {children}
    </div>
  );
}

/** How to reach them, their type and the order. In the row of tools on a wide screen, stacked
 * in the filter sheet on a phone. */
export function FilterSelects({
  filters,
  onFilters,
  types,
  typeName,
  sort,
  onSort,
  sortLocked,
  stacked = false,
}: FilterSelectsProps & { stacked?: boolean }) {
  const width = stacked ? "w-full" : "max-w-48";
  return (
    <>
      <Labelled label="How you can reach them" stacked={stacked}>
        <Select
          className={width}
          aria-label="How you can reach them"
          value={filters.status}
          onChange={(event) =>
            onFilters({ ...filters, status: event.target.value as ContactFilter })
          }
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_FILTER_LABEL[status]}
            </option>
          ))}
        </Select>
      </Labelled>
      {types.length > 0 ? (
        <Labelled label="Campaign" stacked={stacked}>
          <Select
            className={width}
            aria-label="Campaign"
            value={filters.type}
            onChange={(event) => onFilters({ ...filters, type: event.target.value })}
          >
            <option value="all">Any campaign</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {`${typeName(type.id)} (${type.customers})`}
              </option>
            ))}
          </Select>
        </Labelled>
      ) : null}
      <Labelled label="Order" stacked={stacked}>
        <Select
          className={width}
          aria-label="Order"
          disabled={sortLocked}
          value={sort}
          onChange={(event) => onSort(event.target.value as CompanySort)}
        >
          <option value="best">Best match first</option>
          <option value="newest">Newest first</option>
          <option value="ready">Has an email first</option>
        </Select>
      </Labelled>
    </>
  );
}
