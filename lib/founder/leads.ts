/** The founder's leads: each customer from the search, whether it can be contacted yet, and
 * how far the message to it has got. */

import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

import { webLink } from "./customers";
import { isChecking } from "./live";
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
  customer: Pick<FounderCustomer, "contact" | "phone" | "checking">,
  started: Pick<FounderContact, "email" | "email_status"> | null,
): ContactState {
  if (isChecking(customer)) return "none";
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

/** ready: the ones that can be contacted first. recent: the newest search's finds first,
 * which is the API's numbering. */
export type LeadSort = "ready" | "recent";

export function sortLeads(leads: Lead[], sort: LeadSort): Lead[] {
  if (sort === "ready") return leads;
  return [...leads].sort((a, b) => a.customer.rank - b.customer.rank);
}

/** One place per lead, the same one its Status shows: where the message is once one is started,
 * otherwise how the lead can be contacted. */
export type LeadBucket = ContactState | Exclude<MessageStage, "not_started">;

export function leadBucket(lead: Pick<Lead, "state" | "stage">): LeadBucket {
  return lead.stage === "not_started" ? lead.state : lead.stage;
}

export type ContactFilter = "any" | LeadBucket;

export function filterLeads(leads: Lead[], filter: ContactFilter): Lead[] {
  if (filter === "any") return leads;
  return leads.filter((lead) => !isChecking(lead.customer) && leadBucket(lead) === filter);
}
