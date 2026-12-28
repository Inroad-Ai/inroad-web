"use client";

import { Field } from "@/components/ui/Field";
import type { Scope } from "@/lib/founder/product";

import { Choices } from "./Choices";
import { CountryPicker } from "./CountryPicker";
import { ListInput } from "./ListInput";

const SCOPES: { id: Scope; label: string }[] = [
  { id: "worldwide", label: "Anywhere" },
  { id: "countries", label: "Some countries" },
  { id: "cities", label: "Some cities" },
];

/** Where are your customers: anywhere, some countries, or some cities in a country.
 * Local places are only found by city, so a form with one asks for a city. */
export function WherePicker({
  id,
  scope,
  countries,
  cities,
  hasPlaces,
  errors,
  onChange,
}: {
  id: string;
  scope: Scope;
  countries: string[];
  cities: string[];
  /** True when a kind of buyer is a local place. */
  hasPlaces: boolean;
  errors: { countries?: string; cities?: string };
  onChange: (patch: { scope?: Scope; countries?: string[]; cities?: string[] }) => void;
}) {
  return (
    <div data-invalid={errors.countries || errors.cities ? "" : undefined}>
      <Choices
        label="Where are your customers?"
        options={SCOPES}
        value={scope}
        onChange={(next) => onChange({ scope: next })}
      />
      {hasPlaces && scope !== "cities" ? (
        <p
          className={`mt-3 text-xs ${errors.cities ? "font-sans-semibold text-error" : "text-ink-muted"}`}
          aria-live="polite"
        >
          {errors.cities ?? "Local places are found city by city. Pick Some cities to find them."}
        </p>
      ) : null}
      {scope !== "worldwide" ? (
        <div className="mt-4 grid max-w-md grid-cols-1 gap-4">
          <Field
            label={scope === "cities" ? "Country of those cities" : "Countries"}
            htmlFor={`${id}-countries`}
            error={errors.countries}
          >
            <CountryPicker
              id={`${id}-countries`}
              selected={countries}
              onChange={(next) => onChange({ countries: next })}
            />
          </Field>
          {scope === "cities" ? (
            <div role="group" aria-labelledby={`${id}-cities`}>
              <Field
                label="Cities"
                labelId={`${id}-cities`}
                error={errors.cities}
                hint="Press Enter after each one, like London."
              >
                <ListInput
                  value={cities}
                  placeholder="Add a city"
                  onChange={(next) => onChange({ cities: next })}
                />
              </Field>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
