"use client";

import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useExploreIndustries } from "@/lib/data/explore";

/** Every industry IntroLee has, as cards, and a box for any other. Picking a card
 * or typing both set the same answer; a typed one is built after setup. */
export function IndustryPicker({
  value,
  maxLength,
  onChange,
}: {
  value: string;
  maxLength: number;
  onChange: (industry: string) => void;
}) {
  const industries = useExploreIndustries();
  const list = industries.status === "ready" ? industries.data : [];
  const picked = list.find((i) => i.name === value);

  return (
    <div className="grid gap-5">
      <fieldset>
        <legend className="text-sm font-sans-semibold text-ink">
          Which industry do you want to explore?
        </legend>
        {industries.status === "loading" ? (
          <Skeleton className="mt-3 h-40 rounded-lg" />
        ) : list.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No industries are ready yet. Type the one you want below.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.map((i) => {
              const on = picked?.slug === i.slug;
              return (
                <button
                  key={i.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(i.name)}
                  className={`rounded-lg border p-4 text-left transition-colors duration-fast ${
                    on ? "border-ink bg-surface" : "border-line bg-surface hover:border-line-strong"
                  }`}
                >
                  <span className="block text-sm font-sans-semibold text-ink">{i.name}</span>
                  <span className="mt-1 line-clamp-2 block text-xs text-ink-muted">{i.blurb}</span>
                  <span className="mt-2 block text-xs text-ink-muted">
                    {i.companiesTotal} companies
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </fieldset>
      <Field
        label="Another industry"
        hint="Not listed? Type the industry you want. IntroLee finds its companies after setup."
        htmlFor="path-answer"
      >
        <Input
          id="path-answer"
          value={picked ? "" : value}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
    </div>
  );
}
