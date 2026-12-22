"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import type { ExcludeKind, FormErrors, ProductForm, Scope } from "@/lib/founder/product";

import { CountryPicker } from "./CountryPicker";
import { ListInput } from "./ListInput";

const KINDS: { value: ExcludeKind; label: string }[] = [
  { value: "giants", label: "Very large companies" },
  { value: "chains", label: "Chains" },
  { value: "agencies", label: "Agencies" },
  { value: "competitors", label: "Competitors" },
  { value: "government", label: "Government" },
];

/** `where` is the place to search; `leaveOut` is whom to skip. */
export function PlacesAndLimits({
  form,
  errors,
  onChange,
  part,
}: {
  form: ProductForm;
  errors: FormErrors;
  onChange: (patch: Partial<ProductForm>) => void;
  part: "where" | "leaveOut";
}) {
  if (part === "leaveOut") return <LeaveOut form={form} errors={errors} onChange={onChange} />;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Which places first?" htmlFor="product-scope">
        <Select
          id="product-scope"
          className="w-full"
          value={form.scope}
          onChange={(e) => onChange({ scope: e.target.value as Scope })}
        >
          <option value="worldwide">Anywhere</option>
          <option value="countries">In some countries</option>
          <option value="cities">In some cities</option>
        </Select>
      </Field>
      {form.scope !== "worldwide" ? (
        <Field label="Countries" htmlFor="product-countries" error={errors.countries}>
          <CountryPicker
            id="product-countries"
            selected={form.countries}
            onChange={(countries) => onChange({ countries })}
          />
        </Field>
      ) : null}
      {form.scope === "cities" ? (
        <div role="group" aria-labelledby="product-cities">
          <Field
            label="Cities"
            labelId="product-cities"
            error={errors.cities}
            hint="Press Enter after each one."
          >
            <ListInput value={form.cities} onChange={(cities) => onChange({ cities })} />
          </Field>
        </div>
      ) : null}
    </div>
  );
}

function LeaveOut({
  form,
  errors,
  onChange,
}: {
  form: ProductForm;
  errors: FormErrors;
  onChange: (patch: Partial<ProductForm>) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2" role="group" aria-labelledby="product-exclude">
        <Field
          label="Companies to leave out (optional)"
          labelId="product-exclude"
          error={errors.excludeCompanies}
          hint="Existing customers, for example. Press Enter after each name."
        >
          <ListInput
            value={form.excludeCompanies}
            onChange={(excludeCompanies) => onChange({ excludeCompanies })}
          />
        </Field>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-sans-semibold text-ink">Also leave out</legend>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          {KINDS.map(({ value, label }) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <Checkbox
                checked={form.excludeKinds.includes(value)}
                onChange={(e) =>
                  onChange({
                    excludeKinds: e.target.checked
                      ? [...form.excludeKinds, value]
                      : form.excludeKinds.filter((kind) => kind !== value),
                  })
                }
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
