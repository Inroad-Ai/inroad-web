"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { RequiredTag } from "@/components/ui/RequiredTag";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { Textarea } from "@/components/ui/Textarea";
import type { ProductSuggestion } from "@/lib/api-client/client";
import {
  checkRequired,
  type ExcludeKind,
  type FormErrors,
  type ProductForm,
  type ProductKind,
} from "@/lib/founder/product";
import { segmentTypes, siteSource, type SiteRow } from "@/lib/founder/site-read";

import { countryName } from "./CountryPicker";
import { CustomerTypeChips } from "./CustomerTypeChips";
import { ListInput } from "./ListInput";
import { PlacesAndLimits } from "./PlacesAndLimits";
import { ProductRow, type RowSource } from "./ProductRow";

type RowKey =
  | "name"
  | "oneLiner"
  | "website"
  | "where"
  | "category"
  | "kind"
  | "description"
  | "price"
  | "features"
  | "worksWith"
  | "leftOutCompanies"
  | "leftOutKinds";

const KINDS: Record<ProductKind, string> = {
  software: "Software",
  physical: "Physical product",
  service: "Service",
};

const EXCLUDE: Record<ExcludeKind, string> = {
  giants: "Very large companies",
  chains: "Chains",
  agencies: "Agencies",
  competitors: "Competitors",
  government: "Government",
};

const BETTER: RowKey[] = [
  "category",
  "kind",
  "description",
  "price",
  "features",
  "worksWith",
  "leftOutCompanies",
  "leftOutKinds",
];

const LABELS: Record<RowKey, string> = {
  name: "Product name",
  oneLiner: "What it does",
  website: "Website",
  where: "Which places first?",
  category: "Category",
  kind: "Kind",
  description: "Description",
  price: "Price",
  features: "Features",
  worksWith: "Works with",
  leftOutCompanies: "Customers you already have",
  leftOutKinds: "Who to leave out",
};

const HINTS: Partial<Record<RowKey, string>> = {
  category: "The words a buyer would search for.",
  kind: "Changes which companies we look at.",
  description: "Gives the search more to match on.",
  price: "Skips companies too small to pay.",
  features: "Better words for the search.",
  worksWith: "Finds companies that already use these tools.",
  leftOutCompanies: "They are left out, so results are new.",
  leftOutKinds: "Skips kinds of company you do not sell to.",
};

/** The label the site read uses for the same thing, where it has one. */
const SITE_LABELS: Partial<Record<RowKey, string>> = {
  name: "Product name",
  oneLiner: "What it does",
  website: "Website",
  category: "Category",
  kind: "Kind",
  description: "Description",
  price: "Price",
  features: "Features",
  worksWith: "Works with",
  leftOutCompanies: "Customers named on your site",
};

const CLEARED: Partial<Record<RowKey, Partial<ProductForm>>> = {
  website: { website: "" },
  category: { category: "" },
  description: { description: "" },
  price: { price: "" },
  features: { features: [] },
  worksWith: { worksWith: [] },
  leftOutCompanies: { excludeCompanies: [] },
  leftOutKinds: { excludeKinds: [] },
};

const joined = (values: string[]) => values.join(", ");

function textOf(form: ProductForm, key: RowKey): string {
  switch (key) {
    case "name":
      return form.name;
    case "oneLiner":
      return form.oneLiner;
    case "website":
      return form.website;
    case "category":
      return form.category;
    case "kind":
      return form.kind;
    case "description":
      return form.description;
    case "price":
      return form.price;
    case "features":
      return joined(form.features);
    case "worksWith":
      return joined(form.worksWith);
    case "leftOutCompanies":
      return joined(form.excludeCompanies);
    case "leftOutKinds":
      return joined(form.excludeKinds.map((kind) => EXCLUDE[kind]));
    case "where":
      if (form.scope === "worldwide") return "Anywhere";
      return form.scope === "cities"
        ? `${joined(form.cities)} (${joined(form.countries.map(countryName))})`
        : joined(form.countries.map(countryName));
  }
}

function errorOf(key: RowKey, errors: FormErrors): string | undefined {
  if (key === "where") return errors.countries ?? errors.cities;
  if (key === "leftOutCompanies") return errors.excludeCompanies;
  return errors[key];
}

/** Four small cards: the product, who buys it, where, and what gets better customers.
 * The same cards are used in onboarding and on the Your product page. */
export function ProductCards({
  form,
  site,
  found,
  checking,
  readAgain,
  onChange,
}: {
  form: ProductForm;
  /** What the last read of the site found, to say where a value came from. */
  site: SiteRow[];
  /** The last read itself, for the kinds of customer it suggests. */
  found: ProductSuggestion | null;
  /** Errors show only once the founder has tried to continue. */
  checking: boolean;
  /** The Read again button of the Website row; left out where the site was just read. */
  readAgain?: { reading: boolean; onRead: () => void };
  onChange: (patch: Partial<ProductForm>) => void;
}) {
  const [editing, setEditing] = useState<RowKey | null>(null);
  const before = useRef<ProductForm | null>(null);
  const errors = checking ? checkRequired(form) : {};
  const suggestions = useMemo(() => (found ? segmentTypes(found) : []), [found]);

  const sourceOf = (key: RowKey): RowSource => {
    const label = SITE_LABELS[key];
    const from = label ? siteSource(site, label, textOf(form, key)) : null;
    return from
      ? { kind: "public", label: "From your site", url: from.url, quote: from.quote }
      : { kind: "told" };
  };

  const open = (key: RowKey) => {
    before.current = form;
    setEditing(key);
  };
  const cancel = () => {
    if (before.current) onChange(before.current);
    setEditing(null);
  };

  const editorOf = (key: RowKey): ReactNode => {
    const label = LABELS[key];
    const text = (field: "name" | "oneLiner" | "website" | "category" | "price") => (
      <Input
        autoFocus
        aria-label={label}
        value={form[field]}
        inputMode={field === "website" ? "url" : undefined}
        onChange={(e) => onChange({ [field]: e.target.value })}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          setEditing(null);
        }}
      />
    );
    switch (key) {
      case "name":
      case "oneLiner":
      case "website":
      case "category":
      case "price":
        return text(key);
      case "description":
        return (
          <Textarea
            autoFocus
            aria-label={label}
            value={form.description}
            onChange={(e) => onChange({ description: e.target.value })}
          />
        );
      case "kind":
        return (
          <Select
            aria-label={label}
            className="w-full"
            value={form.kind}
            onChange={(e) => onChange({ kind: e.target.value as ProductKind })}
          >
            {Object.entries(KINDS).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </Select>
        );
      case "features":
        return (
          <ListInput
            autoFocus
            value={form.features}
            onChange={(features) => onChange({ features })}
          />
        );
      case "worksWith":
        return (
          <ListInput
            autoFocus
            value={form.worksWith}
            onChange={(worksWith) => onChange({ worksWith })}
          />
        );
      case "leftOutCompanies":
        return (
          <ListInput
            autoFocus
            value={form.excludeCompanies}
            onChange={(excludeCompanies) => onChange({ excludeCompanies })}
          />
        );
      case "leftOutKinds":
        return (
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {(Object.keys(EXCLUDE) as ExcludeKind[]).map((kind) => (
              <label key={kind} className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                <Checkbox
                  checked={form.excludeKinds.includes(kind)}
                  onChange={(e) =>
                    onChange({
                      excludeKinds: e.target.checked
                        ? [...form.excludeKinds, kind]
                        : form.excludeKinds.filter((each) => each !== kind),
                    })
                  }
                />
                {EXCLUDE[kind]}
              </label>
            ))}
          </div>
        );
      case "where":
        return <PlacesAndLimits form={form} errors={errors} onChange={onChange} part="where" />;
    }
  };

  const valueOf = (key: RowKey): ReactNode | null => {
    if (key === "kind") return KINDS[form.kind];
    const text = textOf(form, key).trim();
    return text ? <span className="break-words">{text}</span> : null;
  };

  const row = (key: RowKey, required = false, action?: ReactNode) => (
    <ProductRow
      key={key}
      label={LABELS[key]}
      hint={HINTS[key]}
      required={required}
      value={valueOf(key)}
      source={sourceOf(key)}
      error={errorOf(key, errors)}
      editing={editing === key}
      editor={editorOf(key)}
      action={action}
      onEdit={() => open(key)}
      onDone={() => setEditing(null)}
      onCancel={cancel}
      onRemove={CLEARED[key] ? () => onChange(CLEARED[key] ?? {}) : undefined}
    />
  );

  const added = BETTER.filter((key) => key === "kind" || textOf(form, key).trim() !== "").length;
  const typeError = Object.entries(errors).find(([field]) => field.startsWith("type."))?.[1];
  const buyersError = errors.customerTypes ?? typeError;

  const readAction = readAgain ? (
    readAgain.reading ? (
      <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
        <Spinner label="Reading your site" />
        Reading your site
      </span>
    ) : (
      <Button type="button" size="xs" variant="quiet" onClick={readAgain.onRead}>
        Read again
      </Button>
    )
  ) : undefined;

  return (
    <div className="grid gap-6">
      <Card padding="none">
        <h2 className="px-5 pt-5 font-serif text-xl text-ink">Your product</h2>
        <ul className="mt-2 divide-y divide-line">
          {row("name", true)}
          {row("oneLiner", true)}
          {row("website", false, readAction)}
        </ul>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl text-ink">Who buys it</h2>
          <RequiredTag />
        </div>
        <p className="mb-4 mt-1 text-sm text-ink-muted">
          Up to 6 kinds of customer. Each one becomes a tab in your results.
        </p>
        <div data-invalid={buyersError ? "" : undefined}>
          <CustomerTypeChips
            types={form.customerTypes}
            suggestions={suggestions}
            errors={errors}
            onChange={(customerTypes) => onChange({ customerTypes })}
          />
          {buyersError ? (
            <p className="mt-3 text-xs font-sans-semibold text-error" aria-live="polite">
              {buyersError}
            </p>
          ) : null}
        </div>
      </Card>

      <Card padding="none">
        <h2 className="px-5 pt-5 font-serif text-xl text-ink">Where your customers are</h2>
        <ul className="mt-2 divide-y divide-line">{row("where", true)}</ul>
      </Card>

      <Card padding="none">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-5">
          <h2 className="font-serif text-xl text-ink">Get better customers</h2>
          <span className="text-sm text-ink-muted">
            {added} of {BETTER.length} added
          </span>
        </div>
        <ul className="mt-2 divide-y divide-line">{BETTER.map((key) => row(key))}</ul>
      </Card>
    </div>
  );
}
