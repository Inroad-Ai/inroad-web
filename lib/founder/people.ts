/** The People page: everyone found, company by company, and its search and filters. */

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import { companyKey } from "./customers";
import { headlineOf, peopleOf, placeOf, type CompanyPerson } from "./facts";
import { leadsFrom, type Lead } from "./leads";
import { isChecking } from "./live";
import { bestFirst } from "./match";

export interface PersonRow {
  id: string;
  person: CompanyPerson;
  lead: Lead;
  /** The one a message to this company goes to. */
  first: boolean;
  /** How many others were found at the same company. */
  others: number;
  email: string | null;
}

/** The best companies' people first, with everyone at one company together. */
export function personRows(
  customers: FounderCustomer[],
  contacts: FounderContact[],
  productId: string,
): PersonRow[] {
  const leads = leadsFrom(
    customers.filter((customer) => !isChecking(customer)),
    contacts,
    productId,
  );
  return bestFirst(leads).flatMap((lead) => {
    const people = peopleOf(lead.customer);
    return people.map((person, index) => {
      const first = index === 0 && lead.customer.contact.person !== null;
      const typed = first ? lead.contact?.email?.trim() : null;
      return {
        id: `${companyKey(lead.customer)}:${person.name}`,
        person,
        lead,
        first,
        others: people.length - 1,
        email: typed || person.email || null,
      };
    });
  });
}

export type EmailFilter = "any" | "yes" | "no";
export type RoleFilter = "any" | "founder" | "head" | "other";

export const ROLE_LABEL: Record<RoleFilter, string> = {
  any: "Any role",
  founder: "Founders and owners",
  head: "Heads and directors",
  other: "Everyone else",
};

export const EMAIL_LABEL: Record<EmailFilter, string> = {
  any: "Any email",
  yes: "With an email",
  no: "No email yet",
};

export interface PeopleFilters {
  query: string;
  campaign: string;
  role: RoleFilter;
  email: EmailFilter;
  place: string;
}

export const NO_PEOPLE_FILTERS: PeopleFilters = {
  query: "",
  campaign: "all",
  role: "any",
  email: "any",
  place: "all",
};

const FOUNDER = /\b(co-?\s?founder|founder|owner|ceo|chief executive|president|proprietor)\b/i;
const HEAD = /\b(head|director|vp|vice president|chief|lead|manager|c[tmofp]o|partner)\b/i;

export function roleOf(title: string | null | undefined): Exclude<RoleFilter, "any"> {
  if (title && FOUNDER.test(title)) return "founder";
  return title && HEAD.test(title) ? "head" : "other";
}

export const placeOfRow = ({ person, lead }: PersonRow): string | null =>
  person.place ?? placeOf(lead.customer);

/** The places people are in, for the picker. */
export const placesOf = (rows: PersonRow[]): string[] =>
  [...new Set(rows.flatMap((row) => placeOfRow(row) ?? []))].sort();

export function filterPeople(rows: PersonRow[], filters: PeopleFilters): PersonRow[] {
  const needle = filters.query.trim().toLowerCase();
  return rows.filter((row) => {
    const { person, lead } = row;
    const words = [person.name, person.title, headlineOf(person), lead.customer.name];
    return (
      (filters.campaign === "all" || lead.customer.customer_type === filters.campaign) &&
      (filters.role === "any" || roleOf(person.title) === filters.role) &&
      (filters.email === "any" || Boolean(row.email) === (filters.email === "yes")) &&
      (filters.place === "all" || placeOfRow(row) === filters.place) &&
      words.join(" ").toLowerCase().includes(needle)
    );
  });
}
