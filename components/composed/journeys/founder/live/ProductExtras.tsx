"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Textarea } from "@/components/ui/Textarea";
import type { ExcludeKind, FormErrors, ProductForm } from "@/lib/founder/product";

import { ListInput } from "./ListInput";

const EXCLUDE: Record<ExcludeKind, string> = {
  giants: "Very large companies",
  chains: "Chains",
  agencies: "Agencies",
  competitors: "Competitors",
  government: "Government",
};

/** The optional detail on Your product, one field each. A site read fills what it found;
 * the rest stays empty for the founder to add. */
export function ProductExtras({
  form,
  errors,
  readAgain,
  onChange,
}: {
  form: ProductForm;
  errors: FormErrors;
  readAgain?: { reading: boolean; onRead: () => void };
  onChange: (patch: Partial<ProductForm>) => void;
}) {
  const list = (
    id: string,
    label: string,
    hint: string,
    value: string[],
    set: (next: string[]) => void,
  ) => (
    <div role="group" aria-labelledby={`${id}-label`}>
      <Field label={label} labelId={`${id}-label`} hint={hint}>
        <ListInput value={value} onChange={set} />
      </Field>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <Field
          label="Website"
          htmlFor="extra-site"
          hint="We read it to fill the fields below."
          error={errors.website}
        >
          <Input
            id="extra-site"
            inputMode="url"
            placeholder="yourproduct.com"
            value={form.website}
            onChange={(event) => onChange({ website: event.target.value })}
          />
        </Field>
        {readAgain && form.website.trim() ? (
          <div className="mt-2">
            {readAgain.reading ? (
              <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
                <Spinner label="Reading your site" />
                Reading your site
              </span>
            ) : (
              <Button type="button" size="xs" variant="quiet" onClick={readAgain.onRead}>
                Read my site again
              </Button>
            )}
          </div>
        ) : null}
      </div>

      <Field label="Price" htmlFor="extra-price" hint="Skips companies too small to pay.">
        <Input
          id="extra-price"
          placeholder="$29 a month"
          value={form.price}
          onChange={(event) => onChange({ price: event.target.value })}
        />
      </Field>

      {list(
        "extra-features",
        "Features",
        "Press Enter after each one.",
        form.features,
        (features) => onChange({ features }),
      )}
      {list(
        "extra-tools",
        "Tools your buyers use",
        "Finds companies that already use these.",
        form.worksWith,
        (worksWith) => onChange({ worksWith }),
      )}
      {list(
        "extra-customers",
        "Customers you already have",
        "They are left out, so results are new.",
        form.excludeCompanies,
        (excludeCompanies) => onChange({ excludeCompanies }),
      )}

      <div role="group" aria-labelledby="extra-leave-out">
        <p id="extra-leave-out" className="text-sm font-sans-semibold text-ink">
          Who to leave out
        </p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {(Object.keys(EXCLUDE) as ExcludeKind[]).map((kind) => (
            <label key={kind} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <Checkbox
                checked={form.excludeKinds.includes(kind)}
                onChange={(event) =>
                  onChange({
                    excludeKinds: event.target.checked
                      ? [...form.excludeKinds, kind]
                      : form.excludeKinds.filter((each) => each !== kind),
                  })
                }
              />
              {EXCLUDE[kind]}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The words a search matches on. */
export function ProductWords({
  form,
  onChange,
}: {
  form: ProductForm;
  onChange: (patch: Partial<ProductForm>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6">
      <Field label="Category" htmlFor="extra-category" hint="The words a buyer would search for.">
        <Input
          id="extra-category"
          value={form.category}
          onChange={(event) => onChange({ category: event.target.value })}
        />
      </Field>

      <Field
        label="Description"
        htmlFor="extra-description"
        hint="Gives the search more to match on."
      >
        <Textarea
          id="extra-description"
          value={form.description}
          onChange={(event) => onChange({ description: event.target.value })}
        />
      </Field>
    </div>
  );
}
