/** What is known about a company and its people, in words. Everything here was read from a
 * page or the founder's own account; a missing fact stays missing. */

import type { FounderCustomer } from "@/lib/api-client/client";

export type CompanyFacts = NonNullable<FounderCustomer["facts"]>;
export type SocialLink = NonNullable<CompanyFacts["links"]>[number];
export type CompanyPerson = NonNullable<FounderCustomer["people"]>[number];

type WithPeople = Pick<FounderCustomer, "contact" | "people">;

export const logoOf = (item: { facts?: CompanyFacts | null }): string | null =>
  item.facts?.logo_url ?? null;

export const placeOf = (customer: Pick<FounderCustomer, "facts" | "address">): string | null =>
  customer.facts?.place ?? customer.address ?? null;

/** Everyone worth writing to at a company, best first. */
export function peopleOf(customer: WithPeople): CompanyPerson[] {
  const { person, email } = customer.contact;
  if (!person) return customer.people ?? [];
  const first: CompanyPerson = {
    ...person,
    email: email?.value && !email.shared_inbox ? email.value : null,
  };
  return [first, ...(customer.people ?? []).filter((each) => each.name !== person.name)];
}

const ROLES: [RegExp, string][] = [
  [/\bco-?\s?founder\b/i, "the co-founder"],
  [/\bfounder\b/i, "the founder"],
  [/\bowner\b/i, "the owner"],
  [/\b(ceo|chief executive)\b/i, "the CEO"],
  [/\b(cto|chief technology)\b/i, "the CTO"],
  [/\b(cmo|chief marketing)\b/i, "the CMO"],
  [/\b(coo|chief operating)\b/i, "the COO"],
];
// A title that is only a department, with no role in it.
const DEPARTMENT =
  /^(operations|sales|marketing|support|customer support|customer success|finance|hr|human resources|people|product|engineering|growth|it)$/i;

/** "Found the co-founder and 2 more", or null when nobody was named. */
export function foundWho(customer: WithPeople): string | null {
  const people = peopleOf(customer);
  if (!people.length) return null;
  const title = people[0].title?.trim() ?? "";
  const role = ROLES.find(([pattern]) => pattern.test(title))?.[1];
  const who =
    role ??
    (DEPARTMENT.test(title)
      ? `someone in ${title}`
      : title && title.length <= 40
        ? `their ${title}`
        : "someone to write to");
  return `Found ${who}${people.length > 1 ? ` and ${people.length - 1} more` : ""}`;
}

/** The person's own words for their job, when they say more than the title does. */
export function headlineOf(person: Pick<CompanyPerson, "headline" | "title">): string | null {
  const headline = person.headline?.trim();
  if (!headline || headline.toLowerCase() === person.title?.trim().toLowerCase()) return null;
  return headline;
}

const MONEY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** "Raised a Series A, $12M": only what the report itself says. */
export function fundingLine(customer: Pick<FounderCustomer, "funding">): string | null {
  const { funding } = customer;
  if (!funding) return null;
  const { stage, amount_usd: amount } = funding;
  const what = stage ? `a ${stage}${/round$/i.test(stage) ? "" : " round"}` : "funding";
  return `Raised ${what}${amount ? `, ${MONEY.format(amount)}` : ""}`;
}

/** "Mar 2026": a round is news for longer than a day, so the year matters. */
export function reportedOn(iso: string): string | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}
