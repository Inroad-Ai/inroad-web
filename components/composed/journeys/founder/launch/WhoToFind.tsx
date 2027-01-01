"use client";

import { useState } from "react";

import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { buyerFromGoal } from "@/lib/founder/buyer-from-goal";
import {
  buyerKind,
  checkWanted,
  firstProduct,
  type FirstProduct,
} from "@/lib/founder/first-product";

import { BuyerKinds } from "../live/BuyerKinds";
import { WherePicker } from "../live/WherePicker";

/** What the sentence already says about who to find; the founder can change it. */
export function useWhoToFind(text: string) {
  const [answers, setAnswers] = useState<FirstProduct>(() => {
    const said = buyerFromGoal(text);
    return {
      ...firstProduct("", null),
      buyers: said.buyer ? [said.buyer] : [],
      ...(said.where ?? {}),
    };
  });
  return {
    answers,
    errors: checkWanted(answers),
    change: (patch: Partial<FirstProduct>) => setAnswers((now) => ({ ...now, ...patch })),
  };
}

/** Takes the founder to the first answer that is missing: on a phone it can be off screen. */
export function goToProblem(errors: ReturnType<typeof checkWanted>) {
  const field = errors.buyers
    ? "#who-to-find"
    : errors.countries
      ? "#who-to-find-where-countries"
      : "[aria-labelledby='who-to-find-where-cities'] input";
  document.querySelector<HTMLElement>(field)?.focus();
}

/** Asks who to look for before a search spends anything. */
export function WhoToFind({
  answers,
  errors,
  onChange,
}: {
  answers: FirstProduct;
  /** Shown once the founder tried to start. */
  errors: ReturnType<typeof checkWanted>;
  onChange: (patch: Partial<FirstProduct>) => void;
}) {
  const buyer = answers.buyers[0] ?? "";
  const named = buyer.trim();
  const isPlace = Boolean(named) && buyerKind(answers, named) === "place";
  return (
    <div className="grid gap-4">
      <Field
        label="Who do you want to find? (optional)"
        htmlFor="who-to-find"
        error={errors.buyers}
        hint="Leave it empty and we start with the main buyer on your website. You can add others later."
      >
        <Input
          id="who-to-find"
          className="max-sm:text-base"
          maxLength={200}
          placeholder="For example: dental clinics"
          aria-invalid={errors.buyers ? true : undefined}
          value={buyer}
          onChange={(event) => onChange({ buyers: event.target.value ? [event.target.value] : [] })}
        />
      </Field>
      {named ? (
        <BuyerKinds
          id="who-to-find-kind"
          buyers={[named]}
          kindOf={(each) => buyerKind(answers, each)}
          onPick={(each, kind) =>
            onChange({ buyerKinds: { ...answers.buyerKinds, [each.toLowerCase()]: kind } })
          }
        />
      ) : null}
      {isPlace || answers.scope !== "worldwide" ? (
        <WherePicker
          id="who-to-find-where"
          scope={answers.scope}
          countries={answers.countries}
          cities={answers.cities}
          hasPlaces={isPlace}
          errors={{ countries: errors.countries, cities: errors.cities }}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
}
