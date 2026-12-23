"use client";

import { useMemo } from "react";

import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import type { ProductSuggestion } from "@/lib/api-client/client";
import { buyerSuggestions } from "@/lib/founder/buyer-suggestions";
import type { FormErrors, ProductForm } from "@/lib/founder/product";
import { segmentTypes } from "@/lib/founder/site-read";

import { BuyerChips } from "./BuyerChips";
import { Choices, PRODUCT_KINDS } from "./Choices";
import { CountryPicker } from "./CountryPicker";

/** The few answers every search needs: name, one sentence, kind, who buys it and where.
 * The same form in onboarding and on Your product, filled from the site when it was read. */
export function ProductBasics({
  form,
  found,
  errors,
  onChange,
}: {
  form: ProductForm;
  /** The last site read, for its buyer suggestions; null when there is none. */
  found: ProductSuggestion | null;
  errors: FormErrors;
  onChange: (patch: Partial<ProductForm>) => void;
}) {
  const ideas = useMemo(() => {
    const fromSite = found ? segmentTypes(found).map((type) => ({ name: type.name, type })) : [];
    const common = buyerSuggestions(form.kind)
      .filter((name) => !fromSite.some((idea) => idea.name.toLowerCase() === name.toLowerCase()))
      .map((name) => ({ name }));
    return [...fromSite, ...common];
  }, [found, form.kind]);
  const typeError = Object.entries(errors).find(([field]) => field.startsWith("type."))?.[1];
  const buyersError = errors.customerTypes ?? typeError;

  return (
    <div className="grid gap-6">
      <Field label="Product name" htmlFor="basics-name" error={errors.name}>
        <Input
          id="basics-name"
          value={form.name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </Field>

      <Field label="What it does, in one sentence" htmlFor="basics-line" error={errors.oneLiner}>
        <Input
          id="basics-line"
          value={form.oneLiner}
          onChange={(event) => onChange({ oneLiner: event.target.value })}
        />
      </Field>

      <div>
        <p className="text-sm font-sans-semibold text-ink">What kind of product is it?</p>
        <Choices
          label="What kind of product is it?"
          options={PRODUCT_KINDS}
          value={form.kind}
          onChange={(kind) => onChange({ kind })}
        />
      </div>

      <div data-invalid={buyersError ? "" : undefined}>
        <label htmlFor="basics-buyers" className="text-sm font-sans-semibold text-ink">
          Who buys it?
        </label>
        <p className="mb-2 mt-1 text-xs text-ink-muted">
          Up to 6. Each one becomes a tab in your results.
        </p>
        <BuyerChips
          id="basics-buyers"
          types={form.customerTypes}
          ideas={ideas}
          errors={errors}
          onChange={(customerTypes) => onChange({ customerTypes })}
        />
        {buyersError ? (
          <p className="mt-2 text-xs font-sans-semibold text-error" aria-live="polite">
            {buyersError}
          </p>
        ) : null}
      </div>

      <div data-invalid={errors.countries ? "" : undefined}>
        <p className="text-sm font-sans-semibold text-ink">Where are your customers?</p>
        <p className="mt-1 text-xs text-ink-muted">We look there first.</p>
        <Choices
          label="Where are your customers?"
          options={[
            { id: "worldwide" as const, label: "Anywhere" },
            { id: "countries" as const, label: "Some countries" },
          ]}
          value={form.scope === "worldwide" ? "worldwide" : "countries"}
          onChange={(scope) => onChange({ scope })}
        />
        {form.scope !== "worldwide" ? (
          <div className="mt-4 max-w-md">
            <Field label="Countries" htmlFor="basics-countries" error={errors.countries}>
              <CountryPicker
                id="basics-countries"
                selected={form.countries}
                onChange={(countries) => onChange({ countries })}
              />
            </Field>
          </div>
        ) : null}
      </div>
    </div>
  );
}
