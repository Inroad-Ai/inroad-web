"use client";

import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type { FormErrors, ProductForm, ProductKind } from "@/lib/founder/product";

import { ListInput } from "./ListInput";

const KINDS: { value: ProductKind; label: string }[] = [
  { value: "software", label: "Software" },
  { value: "physical", label: "Physical product" },
  { value: "service", label: "Service" },
];

/** `main` holds what every search needs; `more` holds the optional details. */
export function ProductFields({
  form,
  errors,
  onChange,
  part,
}: {
  form: ProductForm;
  errors: FormErrors;
  onChange: (patch: Partial<ProductForm>) => void;
  part: "main" | "more";
}) {
  if (part === "more") return <MoreFields form={form} errors={errors} onChange={onChange} />;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Product name" htmlFor="product-name" error={errors.name}>
        <Input
          id="product-name"
          value={form.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="What it does, in one sentence" htmlFor="product-line" error={errors.oneLiner}>
          <Input
            id="product-line"
            value={form.oneLiner}
            onChange={(e) => onChange({ oneLiner: e.target.value })}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Description" htmlFor="product-about" error={errors.description}>
          <Textarea
            id="product-about"
            value={form.description}
            placeholder="What it does, who uses it and why they pay for it."
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </Field>
      </div>
      <Field
        label="Category"
        htmlFor="product-category"
        error={errors.category}
        hint="The words a buyer would search for."
      >
        <Input
          id="product-category"
          value={form.category}
          placeholder="Online booking software"
          onChange={(e) => onChange({ category: e.target.value })}
        />
      </Field>
      <Field label="Kind" htmlFor="product-kind">
        <Select
          id="product-kind"
          className="w-full"
          value={form.kind}
          onChange={(e) => onChange({ kind: e.target.value as ProductKind })}
        >
          {KINDS.map((kind) => (
            <option key={kind.value} value={kind.value}>
              {kind.label}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}

function MoreFields({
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
      <Field
        label="Website (optional)"
        htmlFor="product-website"
        error={errors.website}
        hint="Buyers check it before they reply."
      >
        <Input
          id="product-website"
          inputMode="url"
          value={form.website}
          placeholder="yourproduct.com"
          onChange={(e) => onChange({ website: e.target.value })}
        />
      </Field>
      <div role="group" aria-labelledby="product-features">
        <Field
          label="Features (optional)"
          labelId="product-features"
          error={errors.features}
          hint="Press Enter after each one."
        >
          <ListInput value={form.features} onChange={(features) => onChange({ features })} />
        </Field>
      </div>
      <div role="group" aria-labelledby="product-works-with">
        <Field
          label="Works with (optional)"
          labelId="product-works-with"
          error={errors.worksWith}
          hint="Tools it connects to. Press Enter after each one."
        >
          <ListInput value={form.worksWith} onChange={(worksWith) => onChange({ worksWith })} />
        </Field>
      </div>
      <Field label="Price (optional)" htmlFor="product-price" error={errors.price}>
        <Input
          id="product-price"
          value={form.price}
          placeholder="$20 per user, per month"
          onChange={(e) => onChange({ price: e.target.value })}
        />
      </Field>
    </div>
  );
}
