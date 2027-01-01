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

/** What Write sends to start a contact: the run whose list is on screen and the company
 * itself. Ranks move while a search runs, so the key, not the number, names the company. */
export function contactRequest(
  runId: string,
  customer: Pick<FounderCustomer, "kind" | "name" | "url" | "rank">,
): { runId: string; rank: number; name: string; companyKey: string } {
  return { runId, rank: customer.rank, name: customer.name, companyKey: customerKey(customer) };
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

/** Whether Gmail is connected, so IntroLee can send. "loading" until the connections arrive. */
export type GmailState = "connected" | "missing" | "loading";

/** The one big button under a founder's message. */
export type MainAction =
  "send" | "connect_gmail" | "fix_address" | "copy_open_contact" | "copy_open_page" | "copy";

/** With an address: send from Gmail, or connect Gmail first, or, for an address that bounced,
 * find another. Without one: the contact page, another page, or just copying the message. */
export function mainAction(
  reach: Reach,
  gmail: GmailState,
  emailStatus: string | null | undefined,
): MainAction {
  if (reach.kind === "email") {
    if (describeEmailStatus(emailStatus).level === "danger") return "fix_address";
    return gmail === "missing" ? "connect_gmail" : "send";
  }
  if (reach.kind === "contact_form") return "copy_open_contact";
  if (reach.kind === "page") return "copy_open_page";
  return "copy";
}

/** Opens the founder's own email app with the message filled in. */
export function mailtoLink(address: string, subject: string, body: string): string {
  const query = new URLSearchParams({ subject, body }).toString().replace(/\+/g, "%20");
  return `mailto:${encodeURIComponent(address).replace(/%40/g, "@")}?${query}`;
}

/** The Gmail conversation an email went out in. */
export function gmailThreadLink(threadId: string): string {
  return `https://mail.google.com/mail/u/0/#all/${threadId}`;
}

/** Which follow-up comes next: the highest email already started, or the one after it once it
 * is sent. Null when the first email is not sent yet or the last follow-up is used. */
export function nextFollowUp(
  emails: { sequence: number; sent: boolean }[],
  maxFollowUps = 3,
): number | null {
  const firstSent = emails.some((e) => e.sequence === 0 && e.sent);
  if (!firstSent) return null;
  const last = emails.reduce((top, e) => (e.sequence > top.sequence ? e : top), emails[0]);
  const next = last.sent ? last.sequence + 1 : last.sequence;
  return next >= 1 && next <= maxFollowUps ? next : null;
}

/** The tabs on the Messages page for a founder's customers. */
export type MessageTab = "all" | "not_started" | "draft" | "scheduled" | "sent" | "replied";

export const MESSAGE_TABS: { id: MessageTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "not_started", label: "Not started" },
  { id: "draft", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
  { id: "sent", label: "Sent" },
  { id: "replied", label: "Replied" },
];

/** Which tab a contact is under. Sent also covers one marked as sent by hand. */
export function messageTab(status: ContactStatus): Exclude<MessageTab, "all"> {
  if (status === "none") return "not_started";
  if (status === "contacted") return "sent";
  return status;
}

/** The contacts under a tab whose company, buyer or subject has every word of the search. */
export function filterContacts<
  T extends Pick<FounderContact, "status" | "name" | "subject"> & {
    customer: Pick<FounderCustomer, "name">;
  },
>(contacts: T[], tab: MessageTab, query: string): T[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return contacts.filter((c) => {
    if (tab !== "all" && messageTab(c.status) !== tab) return false;
    const text = `${c.customer.name} ${c.name} ${c.subject ?? ""}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
