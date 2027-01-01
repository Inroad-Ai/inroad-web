"use client";

import { countryName } from "@/components/composed/journeys/founder/live/CountryPicker";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import type { FounderIntent } from "@/lib/founder/product";
import { placeNames } from "@/lib/founder/results";

/** Who a search looks for, where, and who it leaves out. Changed on Your product. */
export function LookingFor({ product }: { product: FounderIntent }) {
  const { customer_types: types, where, exclude } = product;
  const leftOut = [...exclude.companies, ...exclude.kinds];
  return (
    <Panel
      title="Who we look for"
      action={
        <Button href="/product?tab=details" variant="quiet" size="sm">
          Change
        </Button>
      }
    >
      {types.length === 0 ? (
        <p className="text-sm text-ink-muted">Say who buys your product and we look for them.</p>
      ) : null}
      <ul className="grid gap-3 text-sm">
        {types.map((type) => (
          <li key={type.id}>
            <p className="font-sans-semibold text-ink">{type.name}</p>
            <p className="text-ink-muted">{type.description}</p>
            {type.buyer_titles.length ? (
              <p className="text-ink">{type.buyer_titles.join(", ")}</p>
            ) : null}
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid gap-3 border-t border-line pt-3 text-sm sm:grid-cols-2">
        {where ? (
          <div>
            <dt className="text-ink-muted">Where</dt>
            <dd className="text-ink">{placeNames(product, countryName) ?? "Worldwide"}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-ink-muted">Left out</dt>
          <dd className="break-words text-ink">
            {leftOut.length ? leftOut.join(", ") : "Nothing"}
          </dd>
        </div>
      </dl>
    </Panel>
  );
}
