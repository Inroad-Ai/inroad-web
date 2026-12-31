import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { CompanyFilters, Loosen } from "@/lib/founder/companies";
import { NO_FILTERS } from "@/lib/founder/companies";

const COUNT = [
  "these filters",
  "this filter",
  "both filters",
  "all three filters",
  "all four filters",
];

/** No row passes. Shows what comes back when one filter goes. */
export function NothingPasses({
  options,
  filters,
  onFilters,
}: {
  options: Loosen[];
  filters: CompanyFilters;
  onFilters: (next: CompanyFilters) => void;
}) {
  return (
    <div className="grid justify-items-center gap-2 rounded-card border border-line bg-surface px-4 py-12 text-center">
      <span className="text-accent">
        <Ic n="filter" />
      </span>
      <h2 className="text-xl font-sans-semibold text-ink">
        Nothing passes {COUNT[options.length] ?? COUNT[0]}
      </h2>
      <p className="text-sm text-ink-muted">Take one away and see how many come back.</p>
      <ul className="mt-2 grid w-full max-w-md gap-2">
        {options.map((option) => (
          <li key={option.key}>
            <button
              type="button"
              onClick={() => onFilters({ ...filters, [option.key]: NO_FILTERS[option.key] })}
              className="flex w-full items-center justify-between gap-3 rounded-md border border-line px-3 py-2 text-left text-sm hover:bg-surface-raised"
            >
              <span className="flex min-w-0 items-center gap-2 text-ink">
                <Ic n="x" size="s" />
                <span className="break-words">{option.label}</span>
              </span>
              <span className="shrink-0 text-success">
                {option.back ? `brings back ${option.back}` : "not enough alone"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button size="sm" variant="quiet" className="mt-2" onClick={() => onFilters(NO_FILTERS)}>
        Take all filters away
      </Button>
    </div>
  );
}
