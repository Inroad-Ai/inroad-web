"use client";

import type { ReactNode } from "react";

import { BuyerKinds } from "@/components/composed/journeys/founder/live/BuyerKinds";
import { PickList } from "@/components/composed/journeys/founder/live/PickList";
import { WherePicker } from "@/components/composed/journeys/founder/live/WherePicker";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { TypingInput } from "@/components/ui/TypingInput";
import { buyerKind, type FirstProduct, type FirstProductErrors } from "@/lib/founder/first-product";
import { buyerSuggestions } from "@/lib/founder/buyer-suggestions";
import { MAX_CUSTOMER_TYPES } from "@/lib/founder/product";

import { Choices, PRODUCT_KINDS } from "@/components/composed/journeys/founder/live/Choices";
import { ProductInputs } from "@/components/composed/onboarding/ProductInputs";
import { SuggestionRow } from "@/components/composed/onboarding/SuggestionRow";
import { useSuggestions } from "@/hooks/useSuggestions";
import { whereFromPlace } from "@/lib/onboarding/customers";
import type { PlaceOffer } from "@/lib/onboarding/places";
import { shownSuggestions, suggestBody, type SuggestContext } from "@/lib/onboarding/suggest";

const SITE_EXAMPLES = ["olostep.com", "ledgerly.app", "yourproduct.com"] as const;
const LINE_EXAMPLES = [
  "invoicing for freelance designers",
  "a help desk for dental clinics",
  "web data for AI companies",
] as const;

/** Saying what you need: the product's website, or a few short answers, and where. */
export function StepProduct({
  title,
  answers,
  errors,
  suggestedSite,
  offers = [],
  error,
  aside,
  submit,
  ask,
  onChange,
}: {
  /** Replaces the question at the top. */
  title?: string;
  /** In setup: the person's own words, for suggested answers. Without it none are asked for. */
  ask?: SuggestContext;
  answers: FirstProduct;
  errors: FirstProductErrors;
  /** The website found earlier. Often a personal page, so it is only offered. */
  suggestedSite: string | null;
  /** Places to add with one tap. Never picked for the founder. */
  offers?: PlaceOffer[];
  error: string | null;
  /** A panel beside the form on wide screens. */
  aside?: ReactNode;
  /** The buttons that send the form; a caller without them puts its own below. */
  submit?: ReactNode;
  onChange: (next: Partial<FirstProduct>) => void;
}) {
  const hasPlaces =
    !answers.hasSite && answers.buyers.some((buyer) => buyerKind(answers, buyer) === "place");
  // Suggested answers for the short form, from what the person already told us. Asked
  // only in setup and only while the short form shows.
  const typing = Boolean(ask) && !answers.hasSite;
  const told = { about: ask?.about ?? "", goal: ask?.goal ?? "" };
  const lineRemote = useSuggestions(
    ask?.token ?? null,
    "product",
    typing && !answers.oneLiner.trim() ? suggestBody("product", told) : null,
  );
  const buyersRemote = useSuggestions(
    ask?.token ?? null,
    "buyers",
    typing
      ? suggestBody("buyers", {
          ...told,
          product: [answers.name, answers.oneLiner].filter((part) => part.trim()).join(": "),
        })
      : null,
  );
  const lineIdeas = answers.oneLiner.trim()
    ? []
    : shownSuggestions({ remote: lineRemote, fallback: [], taken: "" });
  const buyerIdeas =
    answers.buyers.length >= MAX_CUSTOMER_TYPES
      ? []
      : // The buyer alone: a reason beside each makes the row too long to scan.
        shownSuggestions({ remote: buyersRemote, fallback: [], taken: answers.buyers }).map(
          ({ text }) => ({ text }),
        );
  const where = (
    <div>
      <p className="text-base font-sans-semibold text-ink">Where are your customers?</p>
      <p className="mt-1 text-sm text-ink-muted">We look there first. You can change it later.</p>
      <WherePicker
        id="product-where"
        scope={answers.scope}
        countries={answers.countries}
        cities={answers.cities}
        hasPlaces={hasPlaces}
        errors={errors}
        onChange={onChange}
      />
      <SuggestionRow
        items={offers.map((offer) => ({ text: offer.place.name, reason: offer.source }))}
        onPick={(name) => {
          const offer = offers.find((item) => item.place.name === name);
          const picked = offer && whereFromPlace(offer.place);
          if (picked) onChange(picked);
        }}
      />
    </div>
  );
  return (
    <div className={aside ? "grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]" : ""}>
      <div className="min-w-0">
        <h1 className="text-balance text-2xl font-sans-semibold text-ink">
          {title ??
            (aside ? "What should we work on first?" : "What should we find customers for?")}
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          {answers.hasSite
            ? "Paste your website and we read it. No website yet? Type it, say it or add a file."
            : "A few short answers are enough. You can switch back to a website at any time."}
        </p>

        <div className="mt-6 grid gap-6">
          {/* One box for both forms, so talking keeps listening when it switches them. */}
          <div
            data-invalid={answers.hasSite && errors.website ? "" : undefined}
            className={
              answers.hasSite
                ? "rounded-card border border-line-control bg-paper p-4 shadow-sm focus-within:border-accent"
                : "rounded-card border border-line bg-surface p-5 shadow-sm"
            }
          >
            <ProductInputs answers={answers} onChange={onChange} />
            {answers.hasSite ? (
              <div>
                <TypingInput
                  id="product-site"
                  aria-label="Your product's website"
                  aria-invalid={errors.website ? true : undefined}
                  aria-describedby="product-site-note"
                  inputMode="url"
                  className="!w-full !border-0 !px-1 !text-lg !shadow-none"
                  lead="Paste your website, like"
                  examples={SITE_EXAMPLES}
                  value={answers.website}
                  onChange={(event) => onChange({ website: event.target.value })}
                />
                <p
                  id="product-site-note"
                  aria-live="polite"
                  className={`mt-1 px-1 text-xs ${errors.website ? "font-sans-semibold text-error" : "text-ink-muted"}`}
                >
                  {errors.website ??
                    "We read about 10 pages: home, pricing, customers. About a minute."}
                </p>
                {suggestedSite && suggestedSite !== answers.website ? (
                  <p className="mt-2 text-sm text-ink-muted">
                    {answers.website.trim() ? "Not this one? " : ""}Step 1 has{" "}
                    <span className="break-all text-ink">{suggestedSite}</span>.{" "}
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
              <div className="grid gap-5 motion-safe:animate-fade-in">
                <Field label="Product name" htmlFor="product-name" error={errors.name}>
                  <Input
                    id="product-name"
                    value={answers.name}
                    onChange={(event) => onChange({ name: event.target.value })}
                  />
                </Field>
                <div>
                  <Field
                    label="What does it do?"
                    htmlFor="product-does"
                    hint="One sentence."
                    error={errors.oneLiner}
                  >
                    <TypingInput
                      id="product-does"
                      lead="Like"
                      examples={LINE_EXAMPLES}
                      value={answers.oneLiner}
                      onChange={(event) => onChange({ oneLiner: event.target.value })}
                    />
                  </Field>
                  {answers.oneLiner.trim() ? (
                    <div className="mt-1.5">
                      <Provenance kind="told" label="From what you told us" />
                    </div>
                  ) : null}
                  <SuggestionRow items={lineIdeas} onPick={(oneLiner) => onChange({ oneLiner })} />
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
                <div>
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
                  <SuggestionRow
                    items={buyerIdeas}
                    onPick={(buyer) => onChange({ buyers: [...answers.buyers, buyer] })}
                  />
                </div>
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
            {answers.hasSite && submit ? (
              <div className="mt-5 flex flex-wrap justify-end gap-2 max-sm:[&>*]:flex-1">
                {submit}
              </div>
            ) : null}
          </div>

          {where}

          {!answers.hasSite && submit ? <div className="flex flex-wrap gap-2">{submit}</div> : null}

          {error ? <Notice boxed>{error}</Notice> : null}
        </div>
      </div>
      {aside}
    </div>
  );
}
