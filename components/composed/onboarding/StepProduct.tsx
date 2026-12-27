"use client";

import { BuyerKinds } from "@/components/composed/journeys/founder/live/BuyerKinds";
import { PickList } from "@/components/composed/journeys/founder/live/PickList";
import { WherePicker } from "@/components/composed/journeys/founder/live/WherePicker";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { buyerKind, type FirstProduct, type FirstProductErrors } from "@/lib/founder/first-product";
import { buyerSuggestions } from "@/lib/founder/buyer-suggestions";
import { MAX_CUSTOMER_TYPES } from "@/lib/founder/product";

import { Choices, PRODUCT_KINDS } from "@/components/composed/journeys/founder/live/Choices";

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
  /** The website found earlier. Often a personal page, so it is only offered. */
  suggestedSite: string | null;
  error: string | null;
  onChange: (next: Partial<FirstProduct>) => void;
}) {
  const named = answers.name.trim();
  const hasPlaces =
    !answers.hasSite && answers.buyers.some((buyer) => buyerKind(answers, buyer) === "place");
  return (
    <div>
      <h1 className="text-balance text-3xl font-sans-bold tracking-tight text-ink">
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
              <div>
                <p className="text-sm font-sans-semibold text-ink">What kind of product is it?</p>
                <Choices
                  label="What kind of product is it?"
                  options={PRODUCT_KINDS}
                  value={answers.kind}
                  onChange={(kind) => onChange({ kind })}
                />
              </div>
              <Field
                label="Who buys it?"
                htmlFor="product-buyers"
                hint="Pick as many as fit, up to 6. Type your own and press Enter."
                error={errors.buyers}
              >
                <PickList
                  id="product-buyers"
                  values={answers.buyers}
                  options={buyerSuggestions(answers.kind)}
                  max={MAX_CUSTOMER_TYPES}
                  invalid={Boolean(errors.buyers)}
                  onChange={(buyers) => onChange({ buyers })}
                />
              </Field>
              <BuyerKinds
                id="product-buyer-kind"
                buyers={answers.buyers}
                kindOf={(buyer) => buyerKind(answers, buyer)}
                onPick={(buyer, kind) =>
                  onChange({
                    buyerKinds: { ...answers.buyerKinds, [buyer.trim().toLowerCase()]: kind },
                  })
                }
              />
            </div>
          )}
        </div>

        <div>
          <p className="text-base font-sans-semibold text-ink">Where are your customers?</p>
          <p className="mt-1 text-sm text-ink-muted">
            We look there first. You can change it later.
          </p>
          <WherePicker
            id="product-where"
            scope={answers.scope}
            countries={answers.countries}
            cities={answers.cities}
            hasPlaces={hasPlaces}
            errors={errors}
            onChange={onChange}
          />
        </div>

        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </div>
  );
}
