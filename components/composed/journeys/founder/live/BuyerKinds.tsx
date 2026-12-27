"use client";

import { Select } from "@/components/ui/Select";
import { CUSTOMER_KINDS, type CustomerKind } from "@/lib/founder/product";

/** One row per chosen buyer with what it is: companies, local places or communities.
 * Each starts as a guess from the name. */
export function BuyerKinds({
  id,
  buyers,
  kindOf,
  onPick,
}: {
  id: string;
  buyers: string[];
  kindOf: (buyer: string) => CustomerKind;
  onPick: (buyer: string, kind: CustomerKind) => void;
}) {
  if (!buyers.length) return null;
  return (
    <div>
      <p className="text-sm font-sans-semibold text-ink">What are they?</p>
      <p className="mt-1 text-xs text-ink-muted">
        We guessed from the name. Local places are found on a map, city by city.
      </p>
      <ul className="mt-2 grid gap-2">
        {buyers.map((buyer, index) => (
          <li key={buyer} className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${id}-${index}`} className="text-sm text-ink">
              {buyer}
            </label>
            <Select
              id={`${id}-${index}`}
              value={kindOf(buyer)}
              onChange={(event) => {
                const picked = CUSTOMER_KINDS.find((kind) => kind.id === event.target.value);
                if (picked) onPick(buyer, picked.id);
              }}
            >
              {CUSTOMER_KINDS.map((kind) => (
                <option key={kind.id} value={kind.id}>
                  {kind.label}
                </option>
              ))}
            </Select>
          </li>
        ))}
      </ul>
    </div>
  );
}
