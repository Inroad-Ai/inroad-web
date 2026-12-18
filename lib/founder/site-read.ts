/** Rows suggested by reading the founder's own website, and how they fill the form. */

import type { ProductSuggestion } from "@/lib/api-client/client";

import { emptyCustomerType, type CustomerTypeForm, type ProductForm } from "./product";

type Sourced = NonNullable<ProductSuggestion["price"]>;

export interface SiteRow {
  label: string;
  value: string;
  /** The page the words are on; null when it is Inroad's own judgement. */
  url: string | null;
  quote: string | null;
}

const row = (label: string, found: Sourced | null | undefined): SiteRow[] =>
  found?.value
    ? [{ label, value: found.value, url: found.url || null, quote: found.quote || null }]
    : [];

const list = (label: string, found: Sourced[] | undefined): SiteRow[] =>
  found?.length
    ? [
        {
          label,
          value: found.map((item) => item.value).join(", "),
          url: found.find((item) => item.url)?.url ?? null,
          quote: null,
        },
      ]
    : [];

/** What the page shows, in the order of the Your product rows. */
export function siteRows(found: ProductSuggestion): SiteRow[] {
  return [
    ...row("Product name", found.name),
    ...row("What it does", found.one_liner),
    ...row("Description", found.description),
    ...row("Category", found.category),
    ...row("Price", found.price),
    ...list("Who pays", found.who_pays),
    ...list("Features", found.features),
    ...list("Works with", found.works_with),
    ...row("Strongest claim", found.strongest_claim),
    ...list("Customers named on your site", found.customers_named),
    ...(found.segments ?? []).map((segment) => ({
      label: "Could buy it",
      value: `${segment.name}: ${segment.why}`,
      url: segment.url || null,
      quote: segment.quote || null,
    })),
  ];
}

const isBlank = (type: CustomerTypeForm) => !type.name.trim() && !type.description.trim();

/** Fills what is still empty, so nothing the founder typed is replaced. Named
 * customers are left out of the search: they already buy. */
export function fillFromSite(
  form: ProductForm,
  found: ProductSuggestion,
  website: string,
): ProductForm {
  const titles = (found.who_pays ?? []).map((item) => item.value);
  const segments: CustomerTypeForm[] = (found.segments ?? []).map((segment) => ({
    ...emptyCustomerType(),
    kind: "company",
    name: segment.name,
    description: segment.why,
    signals: segment.why,
    buyerTitles: titles,
  }));
  const typed = form.customerTypes.filter((type) => !isBlank(type));
  const named = (found.customers_named ?? []).map((item) => item.value);
  return {
    ...form,
    name: form.name || found.name?.value || "",
    website: form.website || website,
    oneLiner: form.oneLiner || found.one_liner?.value || "",
    description: form.description || found.description?.value || found.one_liner?.value || "",
    category: form.category || found.category?.value || "",
    kind: found.kind && !form.name ? found.kind : form.kind,
    price: form.price || found.price?.value || "",
    features: form.features.length ? form.features : (found.features ?? []).map((f) => f.value),
    worksWith: form.worksWith.length
      ? form.worksWith
      : (found.works_with ?? []).map((item) => item.value),
    customerTypes: typed.length ? typed : segments.length ? segments : form.customerTypes,
    excludeCompanies: [...new Set([...form.excludeCompanies, ...named])],
  };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The site row a saved value came from, or null when the founder typed it. */
export function siteSource(rows: SiteRow[], label: string, value: string): SiteRow | null {
  if (!value.trim()) return null;
  return rows.find((found) => found.label === label && same(found.value, value)) ?? null;
}
