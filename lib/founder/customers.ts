import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { fundingLine } from "./facts";

const FOUND_BY: Record<string, string> = {
  job_posts: "Job posts",
  hn_posts: "Hacker News",
  company_discovery: "Company search",
  web_search: "Web search",
  competitor_customers: "A competitor's customers",
  github: "GitHub",
  yc: "Y Combinator",
  betalist: "BetaList",
  overture: "Local places map",
};

export const foundThrough = (customer: FounderCustomer): string[] =>
  (customer.found_by ?? []).map((source) => FOUND_BY[source] ?? source.replace(/_/g, " "));

const REMOVED: Record<string, string> = {
  competitors: "competitors",
  chains: "chains",
  giants: "very large companies",
  agencies: "agencies",
  closed: "closed",
  excluded: "on your exclude list",
  duplicates: "repeats",
  own_product: "your own product",
  not_companies: "not real companies",
  government: "government",
  wrong_place: "in the wrong place",
  not_a_fit: "not a fit",
};

/** How many names were left out, by reason, most first. */
export function leftOut(run: FounderRun): { reason: string; count: number }[] {
  return Object.entries(run.stats?.removed ?? {})
    .filter(([, count]) => count > 0)
    .map(([reason, count]) => ({ reason: REMOVED[reason] ?? reason.replace(/_/g, " "), count }))
    .sort((a, b) => b.count - a.count);
}

export const KIND_LABEL: Record<FounderCustomer["kind"], string> = {
  company: "Company",
  place: "Local place",
  community: "Community",
  person: "Person",
};

/** The page of one customer in one search. The run is part of the address because a
 * newer search renumbers the list. */
export const customerHref = (runId: string, rank: number, company?: string): string =>
  `/companies/customers/${rank}?run=${encodeURIComponent(runId)}${
    company ? `&company=${encodeURIComponent(company)}` : ""
  }`;

/** The same company in two lists gets the same key, as the API matches them: the website's
 * host and path, lower case, without "www." and the trailing slash. With no website: the kind
 * and the name. */
export function companyKey(customer: Pick<FounderCustomer, "url" | "kind" | "name">): string {
  const raw = customer.url?.trim();
  if (raw) {
    try {
      const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
      const host = url.hostname.toLowerCase().replace(/^www\./, "");
      if (host) return `${host}${url.pathname.toLowerCase().replace(/\/+$/, "")}`;
    } catch {
      // Not a web address; the kind and the name below still tell companies apart.
    }
  }
  return `${customer.kind}:${customer.name.trim().toLowerCase()}`;
}

/** The customer an address points at, or "replaced" when the list is not the one the
 * address was made from, so the wrong company is never shown. */
export function findCustomer(
  run: FounderRun,
  rank: string,
  runParam: string | null,
  /** From a link made while the search ran: find the company itself, since numbers move. */
  companyParam: string | null = null,
): FounderCustomer | "replaced" {
  if (runParam !== run.run_id) return "replaced";
  const customers = run.customers ?? [];
  if (companyParam) {
    return customers.find((customer) => companyKey(customer) === companyParam) ?? "replaced";
  }
  if (!/^\d+$/.test(rank)) return "replaced";
  return customers.find((customer) => customer.rank === Number(rank)) ?? "replaced";
}

export interface Position {
  /** 1-based place in rank order. */
  place: number;
  total: number;
  previous: FounderCustomer | null;
  next: FounderCustomer | null;
}

/** Where a customer stands in the list, and its neighbours in rank order. */
export function positionOf(run: FounderRun, customer: FounderCustomer): Position {
  const ordered = [...(run.customers ?? [])].sort((a, b) => a.rank - b.rank);
  const at = ordered.findIndex((each) => each.rank === customer.rank);
  return {
    place: at + 1,
    total: ordered.length,
    previous: ordered[at - 1] ?? null,
    next: ordered[at + 1] ?? null,
  };
}

/** Addresses come from pages on the open web, so only web links are ever made clickable. */
export function webLink(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const { protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

export interface Reach {
  text: string;
  href: string;
  note: string | null;
}

/** The way in the search chose, in words. */
export function routeLabel(route: string): string {
  if (route === "email") return "Email";
  if (route === "none") return "No way in yet";
  return LINK_TEXT[route] ?? route.replace(/_/g, " ");
}

const LINK_TEXT: Record<string, string> = {
  contact_form: "Contact page",
  join_link: "Join link",
  profile: "Public profile",
};

function emailNote(email: NonNullable<FounderCustomer["contact"]["email"]>): string | null {
  if (email.shared_inbox) return "Shared inbox";
  if (email.status === "verified") return "Verified";
  return email.status === "risky" ? "May bounce" : null;
}

/** The website's host without "www.", or the name: what a company's logo and monogram use. */
export function domainOf(customer: Pick<FounderCustomer, "url" | "name">): string {
  try {
    return customer.url ? new URL(customer.url).hostname.replace(/^www\./, "") : customer.name;
  } catch {
    return customer.name;
  }
}

/** Every way to reach a customer, best first. Empty when nothing was found. */
export function waysToReach({ contact, phone }: FounderCustomer): Reach[] {
  const ways: Reach[] = [];
  if (contact.email?.value) {
    ways.push({
      text: contact.email.value,
      href: `mailto:${encodeURIComponent(contact.email.value).replace(/%40/g, "@")}`,
      note: emailNote(contact.email),
    });
  }
  const link = webLink(contact.link);
  if (link) ways.push({ text: LINK_TEXT[contact.route] ?? "Open link", href: link, note: null });
  if (phone) ways.push({ text: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}`, note: null });
  return ways;
}

/** A WhatsApp chat with a number, only when it carries its country code: a local
 * number would open a chat with a stranger in another country. */
export function whatsAppLink(phone: string | null | undefined): string | null {
  const number = (phone ?? "").trim();
  const digits = number.replace(/\D/g, "");
  return number.startsWith("+") && digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

const COLUMNS = [
  "Name",
  "Kind",
  "Customer type",
  "Website",
  "Why",
  "Proof",
  "Proof link",
  "Contact",
  "Title",
  "Email",
  "Email status",
  "Phone",
  "Contact link",
  "Address",
  "Size (estimate)",
  "Location",
  "Industry",
  "Founded",
  "Funding",
];

/** A cell that starts like a formula is run by spreadsheet apps, and this text comes from the web. */
function cell(value: string | null | undefined): string {
  const text = value ?? "";
  const safe = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function customersCsv(
  customers: FounderCustomer[],
  typeName: (id: string) => string,
): string {
  const rows = customers.map((customer) => {
    const { contact, proof } = customer;
    return [
      customer.name,
      customer.kind,
      typeName(customer.customer_type),
      customer.url,
      customer.why,
      proof[0]?.quote,
      proof[0]?.url,
      contact.person?.name,
      contact.person?.title,
      contact.email?.value,
      contact.email?.value ? contact.email.status : "",
      customer.phone,
      contact.link,
      customer.address,
      customer.staff ? String(customer.staff) : "",
      customer.facts?.place,
      customer.facts?.industry,
      customer.facts?.founded ? String(customer.facts.founded) : "",
      fundingLine(customer),
    ];
  });
  return [COLUMNS, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

/** "ai-sales-tools" reads as "Ai sales tools" when its type was deleted after the search. */
export function typeNamer(types: { id: string; name: string }[]): (id: string) => string {
  const names = new Map(types.map((type) => [type.id, type.name]));
  return (id) => {
    const words = id.replace(/-/g, " ");
    return names.get(id) ?? words.charAt(0).toUpperCase() + words.slice(1);
  };
}

/** The first proof quote, cut at a word so it fits a table cell. */
export function firstSignal(customer: FounderCustomer, max = 110): string | null {
  const quote = customer.proof[0]?.quote?.trim();
  if (!quote) return null;
  if (quote.length <= max) return quote;
  const cut = quote.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

export interface Segment {
  id: string;
  customers: number;
  buyers: number;
}

/** One entry per customer type in the results, in the order the founder saved them. */
export function segments(customers: FounderCustomer[], order: string[]): Segment[] {
  const byId = new Map<string, Segment>();
  for (const customer of customers) {
    const id = customer.customer_type;
    const segment = byId.get(id) ?? { id, customers: 0, buyers: 0 };
    segment.customers += 1;
    if (customer.contact.person) segment.buyers += 1;
    byId.set(id, segment);
  }
  const rank = (id: string) => {
    const at = order.indexOf(id);
    return at === -1 ? order.length : at;
  };
  return [...byId.values()].sort((a, b) => rank(a.id) - rank(b.id));
}

/** "16 Dec": the day a list was made, so the founder knows how fresh it is. */
export function listDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
