import type { FounderContact, WaitingDraft } from "@/lib/api-client/client";
import { webLink } from "@/lib/founder/customers";

export interface QueueEntry {
  personId: string;
  sequence: number;
  company: string;
  /** When the draft was written; null when nothing is written yet. */
  createdAt: string | null;
}

/** The people in `?people=a,b,c`, once each. */
export function parsePicked(value: string | null): string[] {
  return [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ];
}

/** The emails to read: every waiting draft, or, when the founder picked some customers, those
 * customers in the order picked, written or not. */
export function emailQueue(
  drafts: WaitingDraft[],
  contacts: Pick<FounderContact, "person_id" | "customer">[],
  picked: string[],
): QueueEntry[] {
  const entry = (draft: WaitingDraft): QueueEntry => ({
    personId: draft.person_id,
    sequence: draft.sequence_index,
    company: draft.company_name || draft.person_name,
    createdAt: draft.created_at,
  });
  if (picked.length === 0) return drafts.map(entry);
  return picked.flatMap((id) => {
    const draft = drafts.find((d) => d.person_id === id);
    if (draft) return [entry(draft)];
    const contact = contacts.find((c) => c.person_id === id);
    return contact
      ? [{ personId: id, sequence: 0, company: contact.customer.name, createdAt: null }]
      : [];
  });
}

export const entryKey = (entry: { personId: string; sequence: number }): string =>
  `${entry.personId}:${entry.sequence}`;

/** Which email opens after one went out: the one that took its place, skipping those already
 * sent. Null when nothing else is left. */
export function nextAfterSend(
  queue: QueueEntry[],
  sentKey: string,
  sentKeys: ReadonlySet<string>,
): QueueEntry | null {
  const at = queue.findIndex((entry) => entryKey(entry) === sentKey);
  const after = at < 0 ? queue : [...queue.slice(at + 1), ...queue.slice(0, at)];
  return after.find((entry) => !sentKeys.has(entryKey(entry))) ?? null;
}

/** The action on a row of the email list. An answered one goes to writing the answer. */
export function emailAction(
  status: FounderContact["status"],
  personId: string,
): { label: string; href: string } {
  if (status === "replied") {
    return { label: "Write my answer", href: `/messages/${personId}/reply` };
  }
  if (status === "none") return { label: "Write", href: `/messages/new?person=${personId}` };
  if (status === "draft") {
    return { label: "Finish and send", href: `/messages/new?person=${personId}` };
  }
  return { label: "Open", href: `/messages/${personId}` };
}

/** Tomorrow at 09:00 in the founder's own time. */
export function tomorrowAtNine(now: Date): Date {
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  next.setHours(9, 0, 0, 0);
  return next;
}

export interface EmailProof {
  id: string;
  /** Empty when no line can point at it. */
  tag: string;
  title: string;
  text: string;
  quoted: boolean;
  from: string;
  href: string | null;
}

const MAX_QUOTES = 3;

function fromPage(url: string, date?: string | null): string {
  const link = webLink(url);
  const host = link ? new URL(link).hostname.replace(/^www\./, "") : "";
  return [host, date ?? ""].filter(Boolean).join(", ");
}

/** Every sentence found about the customer, more than the page shows as their words. */
export function factsFound(contact: Pick<FounderContact, "customer">): EmailProof[] {
  const { customer } = contact;
  const letter = customer.name.trim().charAt(0).toUpperCase() || "C";
  return customer.proof.map((proof, index) => ({
    id: `q${index}`,
    tag: `${letter}${index + 1}`,
    title: "Their words",
    text: proof.quote,
    quoted: true,
    from: fromPage(proof.url, proof.date),
    href: webLink(proof.url),
  }));
}

/** Which proofs stand beside the email and which found facts it leaves out. `used` holds the
 * ids the text uses, space separated. Until it uses one, their words stay beside it. */
export function splitFacts(
  theirs: EmailProof[],
  found: EmailProof[],
  used: string,
): { shown: EmailProof[]; unused: EmailProof[] } {
  const ids = new Set(used.split(" "));
  const isFact = new Set(found.map((fact) => fact.id));
  const usesOne = found.some((fact) => ids.has(fact.id));
  const beside = theirs.filter((proof) => !usesOne || !isFact.has(proof.id) || ids.has(proof.id));
  const added = usesOne
    ? found.filter((fact) => ids.has(fact.id) && !beside.some((proof) => proof.id === fact.id))
    : [];
  const shown = [...added, ...beside];
  return { shown, unused: found.filter((fact) => !shown.some((proof) => proof.id === fact.id)) };
}

/** The email with one found fact added as its own paragraph, above the last one, which is
 * the sign off. A fact already in the text is not added twice. */
export function withFact(body: string, quote: string): string {
  if (body.includes(quote)) return body;
  const line = `I read this about you: “${quote}”`;
  const parts = body.trim().split(/\n\s*\n/);
  if (parts.length < 2) return [...parts, line].filter(Boolean).join("\n\n");
  return [...parts.slice(0, -1), line, parts[parts.length - 1]].join("\n\n");
}

/** What was read about the customer: their own words first, then their site and why they fit. */
export function theirProofs(contact: Pick<FounderContact, "customer" | "site">): EmailProof[] {
  const { customer, site } = contact;
  const quotes = factsFound(contact).slice(0, MAX_QUOTES);
  const about = site?.description || site?.headings?.join(". ") || site?.title;
  const extra: EmailProof[] = [];
  if (site && about) {
    extra.push({
      id: "site",
      tag: "",
      title: "Their website",
      text: about,
      quoted: false,
      from: fromPage(site.url),
      href: webLink(site.url),
    });
  }
  if (customer.why) {
    extra.push({
      id: "why",
      tag: "",
      title: "Why we chose them",
      text: customer.why,
      quoted: false,
      from: "",
      href: null,
    });
  }
  return [...quotes, ...extra];
}

/** What the founder says about their own product, or nothing when it is not filled in. */
export function yourProofs(
  product: { one_liner?: string; website?: string | null } | null | undefined,
): EmailProof[] {
  const text = product?.one_liner?.trim();
  if (!text) return [];
  const website = product?.website?.trim();
  return [
    {
      id: "product",
      tag: "F1",
      title: "Your product",
      text,
      quoted: true,
      from: website ? fromPage(website) : "",
      href: website ? webLink(website) : null,
    },
  ];
}

export type EmailGroup = "verified" | "published" | "unchecked" | "none";

export const EMAIL_GROUPS: { id: EmailGroup; label: string }[] = [
  { id: "verified", label: "Verified" },
  { id: "published", label: "Published" },
  { id: "unchecked", label: "Not checked" },
  { id: "none", label: "No email yet" },
];

export function emailGroup(contact: Pick<FounderContact, "email" | "email_status">): EmailGroup {
  if (!contact.email) return "none";
  if (contact.email_status === "verified" || contact.email_status === "published") {
    return contact.email_status;
  }
  return "unchecked";
}
