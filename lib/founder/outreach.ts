import { describeEmailStatus } from "@/lib/email-trust";
import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";

export type ContactStatus = FounderContact["status"];

export const STATUS_LABEL: Record<Exclude<ContactStatus, "none">, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  sent: "Sent",
  contacted: "Contacted",
  replied: "Replied",
};

/** The label shown for a message state, or null when there is no message yet. */
export function statusLabel(status: ContactStatus): string | null {
  return status === "none" ? null : STATUS_LABEL[status];
}

function hostOf(url: string): string | null {
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `https://${url}`).hostname
      .toLowerCase()
      .replace(/^www\./, "");
  } catch {
    return null;
  }
}

function pathOf(url: string): string {
  try {
    const raw = /^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `https://${url}`;
    return new URL(raw).pathname.toLowerCase().replace(/\/+$/, "");
  } catch {
    return "";
  }
}

/** The same key inroad-api saves a customer under: the website's host and path, lower case,
 * without "www." and the trailing slash. With no website, the kind and the lower-case name. */
export function customerKey(customer: Pick<FounderCustomer, "kind" | "name" | "url">): string {
  const host = customer.url ? hostOf(customer.url) : null;
  if (host && customer.url) return `${host}${pathOf(customer.url)}`;
  return `${customer.kind}:${customer.name.trim().toLowerCase()}`;
}

/** The contact started for this customer of this product, if any. */
export function contactFor(
  contacts: FounderContact[],
  productId: string,
  customer: Pick<FounderCustomer, "kind" | "name" | "url">,
): FounderContact | null {
  const key = customerKey(customer);
  return contacts.find((c) => c.product_id === productId && c.customer_key === key) ?? null;
}

export type ReachKind = "email" | "contact_form" | "page" | "copy";
export type ReachAction =
  "send" | "gmail_draft" | "send_later" | "copy_open_contact" | "copy_open_page" | "copy";

export interface Reach {
  kind: ReachKind;
  actions: ReachAction[];
  /** Where "Copy message and open the page" goes. */
  link: string | null;
  /** True when the address is checked, so Send later is allowed. */
  trusted: boolean;
}

/** Which buttons go under the message, by the way we can reach the customer. An address, found
 * or typed, always wins; the other ways follow the route the search found. */
export function reachFor(
  contact: Pick<FounderContact, "email" | "email_status"> & {
    customer: Pick<FounderCustomer, "contact">;
  },
): Reach {
  const route = contact.customer.contact.route;
  const link = contact.customer.contact.link ?? null;
  if (contact.email) {
    const trusted = describeEmailStatus(contact.email_status).canSendOneClick;
    return {
      kind: "email",
      actions: trusted ? ["send", "gmail_draft", "send_later"] : ["send", "gmail_draft"],
      link,
      trusted,
    };
  }
  if (route === "contact_form" && link) {
    return { kind: "contact_form", actions: ["copy_open_contact"], link, trusted: false };
  }
  if ((route === "join_link" || route === "profile") && link) {
    return { kind: "page", actions: ["copy_open_page"], link, trusted: false };
  }
  return { kind: "copy", actions: ["copy"], link: null, trusted: false };
}

/** Threads for people that already show in the founder list are left out of the other list,
 * so one customer never shows twice. */
export function withoutFounderContacts<T extends { personId: string }>(
  threads: T[],
  contacts: Pick<FounderContact, "person_id">[],
): T[] {
  const ids = new Set(contacts.map((c) => c.person_id));
  return threads.filter((t) => !ids.has(t.personId));
}
