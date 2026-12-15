import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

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
