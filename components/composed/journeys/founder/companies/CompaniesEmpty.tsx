import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import type { ProductRef } from "@/lib/data/founder";

import { SearchAgain } from "../live/SearchAgain";
import { SoonTag } from "../SoonTag";

const ROWS = [0, 1, 2, 3, 4, 5];

/** A finished search with nothing in it: what to change, and what the list will look like. */
export function CompaniesEmpty({ target }: { target: ProductRef }) {
  return (
    <div className="grid items-center gap-8 py-6 lg:grid-cols-2">
      <div className="max-w-md">
        <span className="grid h-10 w-10 place-items-center rounded-md bg-accent text-on-ink">
          <Ic n="building" />
        </span>
        <h2 className="mt-4 text-2xl font-sans-semibold text-ink">No company yet</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Try wider places, or describe your customers in a different way. Then we look again.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button href="/product" size="sm">
            Change my request
          </Button>
          <SearchAgain target={target} variant="quiet" />
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
          Find companies like one you would love to have
          <SoonTag />
        </p>
      </div>
      <div aria-hidden className="rounded-card border border-line bg-surface p-5 shadow-pop">
        <p className="mb-3 text-xs text-ink-muted">It will look like this</p>
        <ul className="divide-y divide-line">
          {ROWS.map((row) => (
            <li key={row} className="flex items-center gap-4 py-3">
              <span className="h-6 w-6 shrink-0 rounded-sm bg-surface-raised" />
              <span className="h-2 w-20 rounded-full bg-surface-raised" />
              <span className="h-2 flex-1 rounded-full bg-surface-raised" />
              <span className="h-2 w-10 rounded-full bg-surface-raised" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
