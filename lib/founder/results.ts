/** What the live results screen says, worked out from real search and site read data. */

import type { FounderCustomer, ProductSuggestion } from "@/lib/api-client/client";

import type { FounderIntent } from "./product";

/** At or under this many, a finished search offers to look wider. */
export const FEW_RESULTS = 3;

export type EmailTone = "success" | "accent" | "warning" | "neutral";

/** How far the email address of a customer can be trusted. Null when there is none. */
export function emailLabel(
  customer: Pick<FounderCustomer, "contact">,
): { label: string; tone: EmailTone } | null {
  const email = customer.contact.email;
  if (!email?.value?.trim()) return null;
  if (email.status === "verified") return { label: "Verified", tone: "success" };
  if (email.found_by === "website") return { label: "Published", tone: "accent" };
  if (email.status === "risky") return { label: "Unsure", tone: "warning" };
  return { label: "Not checked", tone: "neutral" };
}

const companies = (count: number) => `${count} ${count === 1 ? "company" : "companies"}`;

export function resultsTitle(name: string, searching: boolean, count: number): string {
  if (searching || count === 0) return `Finding customers for ${name}`;
  if (count <= FEW_RESULTS) return `${companies(count)} ${count === 1 ? "fits" : "fit"} exactly`;
  return `${companies(count)} with a reason to buy now`;
}

export function companiesHeading(searching: boolean, count: number): string {
  if (count === 0) return "Companies";
  return searching ? `${companies(count)} so far` : companies(count);
}

/** Customers of the kinds the founder has not tapped away. */
export function withoutHidden<T extends Pick<FounderCustomer, "customer_type">>(
  customers: T[],
  hidden: ReadonlySet<string>,
): T[] {
  return hidden.size ? customers.filter((c) => !hidden.has(c.customer_type)) : customers;
}

export interface KnownRow {
  label: string;
  /** Null when the founder has not said and no site read found it. */
  value: string | null;
  /** Where the value came from, when that is known. */
  source: string | null;
}

/** "Pricing page" for https://x.example/pricing. */
export function pageName(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const last = new URL(url).pathname.split("/").filter(Boolean).pop();
    if (!last) return "Home page";
    const words = last.replace(/\.[a-z]+$/i, "").replace(/[-_]+/g, " ");
    return `${words.charAt(0).toUpperCase()}${words.slice(1)} page`;
  } catch {
    return null;
  }
}

const same = (a: string, b: string | undefined) =>
  a.trim().toLowerCase() === b?.trim().toLowerCase();

/** The places a search was limited to; null when it looks everywhere. */
export function placeNames(
  intent: FounderIntent | null,
  countryName: (code: string) => string,
): string | null {
  const where = intent?.where;
  if (!where || where.scope === "worldwide") return null;
  const names = where.scope === "cities" ? where.cities : where.countries.map(countryName);
  return names.join(", ") || null;
}

export function fewText(place: string | null, canWiden: boolean): string {
  if (place && canWiden) return `You asked for ${place} only. Looking anywhere can find more.`;
  return "Changing who we look for can find more.";
}

export function noneTitle(place: string | null): string {
  return place ? `No company in ${place} fits all of this yet` : "No company fits all of this yet";
}

/** "What we know about your product", from the saved product. `found` is what the site
 * read said: null when nothing was read, undefined while that is not known. */
export function knownRows(
  intent: FounderIntent | null,
  countryName: (code: string) => string,
  found?: ProductSuggestion | null,
): KnownRow[] {
  const product = intent?.product;
  const where = intent?.where;
  const types = intent?.customer_types ?? [];
  const worksWith = product?.works_with ?? [];
  const sell = same(product?.one_liner ?? "", found?.one_liner?.value) ? found?.one_liner : null;
  const price = same(product?.price ?? "", found?.price?.value) ? found?.price : null;
  const buyer = found?.segments?.find((seg) => types.some((type) => same(type.name, seg.name)));
  const tool = found?.works_with?.find((item) => worksWith.some((w) => same(w, item.value)));
  const told = found === null ? "You told us" : null;
  const from = (url: string | null | undefined) => pageName(url) ?? told;
  const rows: [string, string | null | undefined, string | null][] = [
    ["What you sell", product?.one_liner, from(sell?.url)],
    ["Who buys it", types.map((type) => type.name).join(", "), from(buyer?.url)],
    ["Price", product?.price, from(price?.url)],
    ["Works with", worksWith.join(", "), from(tool?.url)],
    [
      "Where",
      where?.scope === "worldwide" ? "Anywhere" : placeNames(intent, countryName),
      where?.scope === "worldwide" ? "You did not say, so we look everywhere" : "You told us",
    ],
  ];
  return rows.map(([label, value, source]) => {
    const shown = value?.trim() || null;
    return { label, value: shown, source: shown ? source : null };
  });
}

export interface SiteNote {
  ok: boolean;
  text: string;
}

/** The website as a buyer sees it: only what the read of the pages can back. */
export function siteNotes(found: ProductSuggestion): SiteNote[] {
  const note = (ok: boolean, yes: string, no: string): SiteNote => ({ ok, text: ok ? yes : no });
  return [
    note(
      Boolean(found.one_liner?.value),
      "Your site says what you do",
      "We could not find a line that says what you do",
    ),
    note(
      Boolean(found.price?.value),
      "The price is on your site",
      "No price found on the pages we read",
    ),
    note(
      Boolean(found.customers_named?.length),
      "Your site names customers",
      "No customer is named on the pages we read. Buyers look for one",
    ),
  ];
}
