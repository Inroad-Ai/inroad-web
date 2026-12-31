import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import {
  countFilters,
  VIEW_LABEL,
  viewCounts,
  type CompanyLead,
  type CompanyView,
} from "@/lib/founder/companies";

import { FilterSelects, type FilterSelectsProps } from "./FilterSelects";

const VIEWS = Object.keys(VIEW_LABEL) as CompanyView[];

/** Tabs, search, filters and order above the table. A phone or a tablet keeps the tabs and the
 * search, and has the rest behind Filters. */
export function CompaniesTools({
  leads,
  onShowOnly,
  ...selects
}: FilterSelectsProps & {
  leads: CompanyLead[];
  /** Opens the filters: only the ticks on a wide screen, all of them on a narrow one. */
  onShowOnly: () => void;
}) {
  const { filters, onFilters } = selects;
  const counts = viewCounts(leads);
  const { ticks, all } = countFilters(filters);
  return (
    <div className="mb-4 grid grid-cols-1 gap-3">
      <Tabs
        items={VIEWS.map((view) => ({
          id: view,
          label: VIEW_LABEL[view],
          count: counts[view] || undefined,
        }))}
        activeId={filters.view}
        onChange={(id) => onFilters({ ...filters, view: id as CompanyView })}
      />
      <div className="flex items-center gap-2 sm:flex-wrap">
        <Input
          type="search"
          className="min-w-0 sm:max-w-xs"
          aria-label="Search companies"
          placeholder="Search this list"
          value={filters.query}
          onChange={(event) => onFilters({ ...filters, query: event.target.value })}
        />
        <div className="contents max-lg:hidden">
          <FilterSelects {...selects} />
        </div>
        <Button size="sm" variant="quiet" className="max-lg:hidden" onClick={onShowOnly}>
          {ticks ? `Show only (${ticks})` : "Show only"}
        </Button>
        <Button
          size="sm"
          variant="quiet"
          className="lg:hidden"
          icon={<Ic n="sliders" />}
          onClick={onShowOnly}
        >
          {all ? `Filters (${all})` : "Filters"}
        </Button>
      </div>
    </div>
  );
}
