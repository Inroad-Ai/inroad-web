/** The founder's leads: each customer from the search, whether it can be contacted yet, and
 * how far the message to it has got. */

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import { webLink } from "./customers";
import { contactFor } from "./outreach";

/** ready: a checked email, a contact form, a join or profile page, or a phone number.
 * unsure: only an email nobody has checked. none: no way to reach them yet. */
export type ContactState = "ready" | "unsure" | "none";

/** sent also covers a message scheduled to send, and one marked as contacted by hand. */
export type MessageStage = "not_started" | "draft" | "sent" | "replied";

export interface Lead {
  customer: FounderCustomer;
  contact: FounderContact | null;
  state: ContactState;
  stage: MessageStage;
}

const TRUSTED = new Set(["verified", "published"]);
const PAGE_ROUTES = new Set(["contact_form", "join_link", "profile"]);
const STATE_ORDER: Record<ContactState, number> = { ready: 0, unsure: 1, none: 2 };

export function contactState(
  customer: Pick<FounderCustomer, "contact" | "phone">,
  started: Pick<FounderContact, "email" | "email_status"> | null,
): ContactState {
  const typed = started?.email?.trim();
  if (typed) return TRUSTED.has(started?.email_status ?? "") ? "ready" : "unsure";
  const found = customer.contact.email;
  if (found?.value?.trim()) return found.status === "verified" ? "ready" : "unsure";
  if (PAGE_ROUTES.has(customer.contact.route) && webLink(customer.contact.link)) return "ready";
  if (customer.phone?.trim()) return "ready";
  return "none";
}

export function messageStage(started: Pick<FounderContact, "status"> | null): MessageStage {
  switch (started?.status) {
    case "draft":
      return "draft";
    case "scheduled":
    case "sent":
    case "contacted":
      return "sent";
    case "replied":
      return "replied";
    default:
      return "not_started";
  }
}

/** Every customer as a lead: the ones that can be contacted first, then by rank. */
export function leadsFrom(
  customers: FounderCustomer[],
  contacts: FounderContact[],
  productId: string,
): Lead[] {
  return customers
    .map((customer) => {
      const contact = contactFor(contacts, productId, customer);
      return {
        customer,
        contact,
        state: contactState(customer, contact),
        stage: messageStage(contact),
      };
    })
    .sort(
      (a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || a.customer.rank - b.customer.rank,
    );
}

export type ContactFilter = "any" | "found" | "missing";
export type MessageFilter = "any" | MessageStage;

export interface LeadFilters {
  contact: ContactFilter;
  message: MessageFilter;
}

export const NO_FILTERS: LeadFilters = { contact: "any", message: "any" };

export function matchesContact(lead: Lead, filter: ContactFilter): boolean {
  if (filter === "found") return lead.state !== "none";
  if (filter === "missing") return lead.state === "none";
  return true;
}

export function matchesMessage(lead: Lead, filter: MessageFilter): boolean {
  return filter === "any" || lead.stage === filter;
}

export function filterLeads(leads: Lead[], filters: LeadFilters): Lead[] {
  return leads.filter(
    (lead) => matchesContact(lead, filters.contact) && matchesMessage(lead, filters.message),
  );
}
