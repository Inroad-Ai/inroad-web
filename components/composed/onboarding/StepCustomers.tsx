"use client";

import { useState, type ReactNode } from "react";

import { BuyerKinds } from "@/components/composed/journeys/founder/live/BuyerKinds";
import { Choices, PRODUCT_KINDS } from "@/components/composed/journeys/founder/live/Choices";
import { PickList } from "@/components/composed/journeys/founder/live/PickList";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { buyerSuggestions } from "@/lib/founder/buyer-suggestions";
import { buyerKind, type FirstProduct, type FirstProductErrors } from "@/lib/founder/first-product";
import { MAX_CUSTOMER_TYPES } from "@/lib/founder/product";
import {
  addCustomerPlace,
  customerWhere,
  placesFromWhere,
  type Place,
  type PlaceOffer,
} from "@/lib/onboarding/places";
import { customersSummary } from "@/lib/onboarding/summary";
import { hasLocalBuyers, LOCAL_NEEDS_CITY } from "@/lib/onboarding/customers";

import { EffectsPanel } from "./EffectsPanel";
import { OnboardingFrame } from "./OnboardingFrame";
import { PlaceBox } from "./PlaceBox";
import { describedBy, Question } from "./Question";
import { SetupFooter } from "./SetupFooter";
import { SuggestionRow } from "./SuggestionRow";

const SITE_HINT = "We read its home, pricing and customer pages, so you type nothing else.";
const WHERE_HINT = "Countries or cities. We look there first.";

/** Step 4, Find customers: the product's website, or a few short answers, and where. */
export function StepCustomers({
  answers,
  errors,
  foundSite,
  offers,
  readsSite,
  resumeCard,
  busy,
  error,
  onChange,
  onBack,
  onFinish,
}: {
  answers: FirstProduct;
  errors: FirstProductErrors;
  /** The website found in step 1. Often a personal page, so it is only offered. */
  foundSite: string | null;
  offers: PlaceOffer[];
  readsSite: boolean;
  resumeCard: ReactNode;
  busy: boolean;
  error: string | null;
  onChange: (next: Partial<FirstProduct>) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const [places, setPlaces] = useState<Place[]>(() => placesFromWhere(answers));
  const website = answers.website;
  const summary = customersSummary({
    website: answers.hasSite ? website : "",
    oneLiner: answers.oneLiner,
    buyers: answers.buyers,
    places: places.map((p) => p.name),
  });

  return (
    <OnboardingFrame
      step={4}
      width="wide"
      title="Find customers"
      subtitle="Your website is enough. No website, answer a few short questions."
      panel={<EffectsPanel summary={summary} />}
      peek={{ label: "What this changes", line: summary.line }}
      footer={
        <SetupFooter
          onBack={onBack}
          label={readsSite ? "Read my website" : "Find customers for me"}
          loading={busy}
          onNext={onFinish}
        />
      }
    >
      <div className="grid gap-6">
        <Question id="product-site" label="Product website" hint={SITE_HINT} error={errors.website}>
          <Input
            id="product-site"
            inputMode="url"
            className="max-sm:text-base"
            placeholder="yourproduct.com"
            aria-describedby={describedBy("product-site", SITE_HINT, errors.website)}
            aria-invalid={errors.website ? true : undefined}
            value={website}
            onChange={(event) =>
              onChange({ website: event.target.value, hasSite: Boolean(event.target.value.trim()) })
            }
          />
          {!website.trim() && foundSite ? (
            <SuggestionRow
              items={[{ text: foundSite, reason: "from step 1" }]}
              onPick={(site) => onChange({ website: site, hasSite: true })}
            />
          ) : null}
        </Question>

        {!answers.hasSite ? (
          <>
            <Question id="product-name" label="Product name" error={errors.name}>
              <Input
                id="product-name"
                className="max-sm:text-base"
                maxLength={120}
                aria-invalid={errors.name ? true : undefined}
                value={answers.name}
                onChange={(event) => onChange({ name: event.target.value })}
              />
            </Question>
            <Question
              id="product-does"
              label="What it does, in one sentence"
              error={errors.oneLiner}
            >
              <Input
                id="product-does"
                className="max-sm:text-base"
                maxLength={300}
                aria-invalid={errors.oneLiner ? true : undefined}
                value={answers.oneLiner}
                onChange={(event) => onChange({ oneLiner: event.target.value })}
              />
            </Question>
            <div>
              <p className="text-sm font-sans-semibold text-ink">What kind of product is it?</p>
              <Choices
                label="What kind of product is it?"
                options={PRODUCT_KINDS}
                value={answers.kind}
                onChange={(kind) => onChange({ kind })}
              />
            </div>
            <Question
              id="product-buyers"
              label="Who buys it?"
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
            </Question>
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
          </>
        ) : null}

        <Question
          id="product-where"
          label="Where do you want customers?"
          hint={WHERE_HINT}
          error={errors.countries ?? errors.cities}
        >
          <PlaceBox
            id="product-where"
            describedBy={describedBy(
              "product-where",
              WHERE_HINT,
              errors.countries ?? errors.cities,
            )}
            places={places}
            offers={offers}
            rule={addCustomerPlace}
            onChange={(next) => {
              setPlaces(next);
              onChange(customerWhere(next));
            }}
          />
          {hasLocalBuyers(answers) && answers.scope !== "cities" && !errors.cities ? (
            <p className="mt-2 text-xs text-ink-muted">{LOCAL_NEEDS_CITY}</p>
          ) : null}
        </Question>

        {resumeCard}
        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </OnboardingFrame>
  );
}
