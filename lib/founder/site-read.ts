/** Rows suggested by reading the founder's own website, and how they fill the form. */

import type { ProductSuggestion } from "@/lib/api-client/client";

import { emptyCustomerType, guessKind, type CustomerTypeForm, type ProductForm } from "./product";

type Sourced = NonNullable<ProductSuggestion["price"]>;

export interface SiteRow {
  label: string;
  value: string;
  /** The page the words are on; null when it is Introlee's own judgement. */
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

const NAME_MAX = 60;
const NAME_MAX_WORDS = 8;

/** A read can hand back a headline or a paragraph as the name; that is not a name. */
export function productName(value: string | undefined): string {
  const name = value?.trim() ?? "";
  const looksLikeOne =
    name.length <= NAME_MAX &&
    name.split(/\s+/).length <= NAME_MAX_WORDS &&
    !/[.!?]\s|\n/.test(name);
  return looksLikeOne ? name : "";
}

/** What the page shows, in the order of the Your product rows. */
export function siteRows(found: ProductSuggestion): SiteRow[] {
  return [
    ...row("Product name", productName(found.name?.value) ? found.name : null),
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

/** What the product rows compare a value with to say "From your site": the site rows,
 * plus the address that was read and the kind of product it stated. */
export function sourceRows(found: ProductSuggestion | null, website: string): SiteRow[] {
  if (!found) return [];
  return [
    ...siteRows(found),
    { label: "Website", value: website, url: website, quote: null },
    ...(found.kind ? [{ label: "Kind", value: found.kind, url: null, quote: null }] : []),
  ];
}

const ONE_LINER_MAX = 300;
const CATEGORY_MAX = 200;

const clip = (text: string, max: number) => text.trim().slice(0, max).trim();

const firstSentence = (text: string) => text.trim().split(/(?<=[.!?])\s/)[0] ?? "";

function hostOf(website: string): string {
  try {
    return new URL(website).hostname.replace(/^www\./, "");
  } catch {
    return website;
  }
}

const isBlank = (type: CustomerTypeForm) => !type.name.trim() && !type.description.trim();

/** The kinds of customer the site named, each as a form row the founder can add. */
export function segmentTypes(found: ProductSuggestion): CustomerTypeForm[] {
  const titles = (found.who_pays ?? []).map((item) => item.value);
  return (found.segments ?? []).map((segment) => ({
    ...emptyCustomerType(),
    kind: guessKind(segment.name),
    name: segment.name,
    description: segment.why,
    signals: segment.why,
    buyerTitles: titles,
  }));
}

/** Fills what is still empty, so nothing the founder typed is replaced. Named
 * customers are left out of the search: they already buy. */
export function fillFromSite(
  form: ProductForm,
  found: ProductSuggestion,
  website: string,
): ProductForm {
  const titles = (found.who_pays ?? []).map((item) => item.value);
  const segments = segmentTypes(found);
  const typed = form.customerTypes.filter((type) => !isBlank(type));
  const named = (found.customers_named ?? []).map((item) => item.value);
  const name = form.name || productName(found.name?.value) || hostOf(website);
  const description = form.description || found.description?.value || "";
  // A site rarely states every field; anything missing is taken from what it did say,
  // so the first search never waits on an optional detail.
  const oneLiner = clip(
    form.oneLiner ||
      found.one_liner?.value ||
      firstSentence(description) ||
      found.strongest_claim?.value ||
      found.category?.value ||
      name,
    ONE_LINER_MAX,
  );
  const category = clip(form.category || found.category?.value || oneLiner, CATEGORY_MAX);
  const fallbackName = clip(
    titles[0] ? `Teams with a ${titles[0]}` : `Buyers of ${category}`,
    CATEGORY_MAX,
  );
  const fallbackType: CustomerTypeForm = {
    ...emptyCustomerType(),
    kind: guessKind(fallbackName),
    name: fallbackName,
    description: oneLiner,
    signals: oneLiner,
    buyerTitles: titles,
  };
  const withSignals = segments.map((type) => ({ ...type, signals: type.signals || oneLiner }));
  return {
    ...form,
    name,
    website: form.website || website,
    oneLiner,
    description: description || oneLiner,
    category,
    kind: found.kind && !form.name ? found.kind : form.kind,
    price: form.price || found.price?.value || "",
    features: form.features.length ? form.features : (found.features ?? []).map((f) => f.value),
    worksWith: form.worksWith.length
      ? form.worksWith
      : (found.works_with ?? []).map((item) => item.value),
    // One to start with: the page offers the site's other kinds of buyer to add.
    customerTypes: typed.length ? typed : [withSignals[0] ?? fallbackType],
    excludeCompanies: [...new Set([...form.excludeCompanies, ...named])],
  };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The site row a saved value came from, or null when the founder typed it. */
export function siteSource(rows: SiteRow[], label: string, value: string): SiteRow | null {
  if (!value.trim()) return null;
  return rows.find((found) => found.label === label && same(found.value, value)) ?? null;
}
