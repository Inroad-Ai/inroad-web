"use client";

import { CountryPicker } from "@/components/composed/journeys/founder/live/CountryPicker";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { SelectableCard } from "@/components/ui/SelectableCard";
import type { FirstProduct, FirstProductErrors } from "@/lib/founder/first-product";
import type { ProductKind } from "@/lib/founder/product";

const KINDS: { id: ProductKind; label: string }[] = [
  { id: "software", label: "Software" },
  { id: "physical", label: "Physical product" },
  { id: "service", label: "Service" },
];

function Choices<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="mt-3 flex flex-wrap gap-2">
      {options.map((option) => (
        <SelectableCard
          key={String(option.id)}
          compact
          className="!w-auto"
          selected={option.id === value}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </SelectableCard>
      ))}
    </div>
  );
}

/** Onboarding step 5 for founders: the product's website, or four short answers, and where. */
export function StepProduct({
  answers,
  errors,
  suggestedSite,
  error,
  onChange,
}: {
  answers: FirstProduct;
  errors: FirstProductErrors;
  /** The website found in step 1. Often a personal page, so it is only offered. */
  suggestedSite: string | null;
  error: string | null;
  onChange: (next: Partial<FirstProduct>) => void;
}) {
  const named = answers.name.trim();
  return (
    <div>
      <h1 className="text-balance font-display text-title text-ink">
        {named ? `Tell us about ${named}` : "Tell us about your product"}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        {answers.hasSite
          ? "Two quick answers. We read the rest from your website and start looking for customers right away."
          : "A few short answers. We filled what we could from what you told us; change anything that is wrong."}
      </p>

      <div className="mt-8 grid gap-8">
        <div>
          <p className="text-base font-sans-semibold text-ink">Does your product have a website?</p>
          <Choices
            label="Does your product have a website?"
            options={[
              { id: true, label: "Yes" },
              { id: false, label: "Not yet" },
            ]}
            value={answers.hasSite}
            onChange={(hasSite) => onChange({ hasSite })}
          />
          {answers.hasSite ? (
            <div className="mt-4">
              <Field
                label="Product website"
                htmlFor="product-site"
                hint="We read about 10 pages: home, pricing, customers. About a minute."
                error={errors.website}
              >
                <Input
                  id="product-site"
                  inputMode="url"
                  placeholder="yourproduct.com"
                  value={answers.website}
                  onChange={(event) => onChange({ website: event.target.value })}
                />
              </Field>
              {suggestedSite && suggestedSite !== answers.website ? (
                <p className="mt-2 text-sm text-ink-muted">
                  Not this one? You told us <span className="text-ink">{suggestedSite}</span> in
                  step 1.{" "}
                  <button
                    type="button"
                    className="font-sans-semibold text-ink underline underline-offset-4"
                    onClick={() => onChange({ website: suggestedSite })}
                  >
                    Use that
                  </button>
                </p>
              ) : null}
            </div>
          ) : (
            <div className="mt-5 grid gap-5">
              <Field label="Product name" htmlFor="product-name" error={errors.name}>
                <Input
                  id="product-name"
                  value={answers.name}
                  onChange={(event) => onChange({ name: event.target.value })}
                />
              </Field>
              <div>
                <Field
                  label="What it does, in one sentence"
                  htmlFor="product-does"
                  error={errors.oneLiner}
                >
                  <Input
                    id="product-does"
                    value={answers.oneLiner}
                    onChange={(event) => onChange({ oneLiner: event.target.value })}
                  />
                </Field>
                {answers.oneLiner.trim() ? (
                  <div className="mt-1.5">
                    <Provenance kind="told" label="From what you told us" />
                  </div>
                ) : null}
              </div>
              <Field
                label="Who buys it?"
                htmlFor="product-buyers"
                hint="A kind of business or person, for example: small design agencies"
                error={errors.buyers}
              >
                <Input
                  id="product-buyers"
                  value={answers.buyers}
                  onChange={(event) => onChange({ buyers: event.target.value })}
                />
              </Field>
              <div>
                <p className="text-sm font-sans-semibold text-ink">What kind of product is it?</p>
                <Choices
                  label="What kind of product is it?"
                  options={KINDS}
                  value={answers.kind}
                  onChange={(kind) => onChange({ kind })}
                />
              </div>
            </div>
          )}
        </div>

        <div>
          <p className="text-base font-sans-semibold text-ink">Where are your customers?</p>
          <p className="mt-1 text-sm text-ink-muted">
            We look there first. You can change it later.
          </p>
          <Choices
            label="Where are your customers?"
            options={[
              { id: "worldwide" as const, label: "Anywhere" },
              { id: "countries" as const, label: "Some countries" },
            ]}
            value={answers.scope}
            onChange={(scope) => onChange({ scope })}
          />
          {answers.scope === "countries" ? (
            <div className="mt-4 max-w-md">
              <Field label="Countries" htmlFor="product-countries" error={errors.countries}>
                <CountryPicker
                  id="product-countries"
                  selected={answers.countries}
                  onChange={(countries) => onChange({ countries })}
                />
              </Field>
            </div>
          ) : null}
        </div>

        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </div>
  );
}
