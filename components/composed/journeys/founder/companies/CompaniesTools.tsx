import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import {
  STATUS_FILTER_LABEL,
  VIEW_LABEL,
  viewCounts,
  type CompanyFilters,
  type CompanyLead,
  type CompanySort,
  type CompanyView,
} from "@/lib/founder/companies";
import type { ContactFilter } from "@/lib/founder/leads";

const VIEWS = Object.keys(VIEW_LABEL) as CompanyView[];
const STATUSES = Object.keys(STATUS_FILTER_LABEL) as ContactFilter[];

/** Tabs, search, filters and order above the table. */
export function CompaniesTools({
  leads,
  filters,
  onFilters,
  types,
  typeName,
  sort,
  onSort,
  sortLocked,
  onShowOnly,
}: {
  leads: CompanyLead[];
  filters: CompanyFilters;
  onFilters: (next: CompanyFilters) => void;
  /** Customer type ids in the results, with how many companies each holds. */
  types: { id: string; customers: number }[];
  typeName: (id: string) => string;
  sort: CompanySort;
  onSort: (next: CompanySort) => void;
  /** A running search keeps its own order. */
  sortLocked: boolean;
  onShowOnly: () => void;
}) {
  const counts = viewCounts(leads);
  const hiddenCount =
    filters.hidden.length +
    filters.hiddenFit.length +
    filters.hiddenSize.length +
    (filters.noFails ? 1 : 0);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="max-w-full overflow-x-auto">
        <Tabs
          items={VIEWS.map((view) => ({ id: view, label: VIEW_LABEL[view], count: counts[view] }))}
          activeId={filters.view}
          onChange={(id) => onFilters({ ...filters, view: id as CompanyView })}
        />
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-2 max-sm:ml-0">
        <Input
          type="search"
          aria-label="Search companies"
          placeholder="Search this list"
          value={filters.query}
          onChange={(event) => onFilters({ ...filters, query: event.target.value })}
        />
        <Select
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
        {types.length > 0 ? (
          <Select
            aria-label="Customer type"
            value={filters.type}
            onChange={(event) => onFilters({ ...filters, type: event.target.value })}
          >
            <option value="all">Any type</option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {`${typeName(type.id)} (${type.customers})`}
              </option>
            ))}
          </Select>
        ) : null}
        <Button size="sm" variant="quiet" onClick={onShowOnly}>
          {hiddenCount ? `Show only (${hiddenCount})` : "Show only"}
        </Button>
        <Select
          aria-label="Order"
          disabled={sortLocked}
          value={sort}
          onChange={(event) => onSort(event.target.value as CompanySort)}
        >
          <option value="newest">Newest first</option>
          <option value="ready">Ready to contact first</option>
        </Select>
      </div>
    </div>
  );
}
