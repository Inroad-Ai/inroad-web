import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { FounderContact } from "@/lib/api-client/client";
import { statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const TONE: Record<ContactStatus, BadgeTone> = {
  none: "neutral",
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

/** The customers a founder started to write to, whatever happened to the search since. */
export function FounderMessagesList({ contacts }: { contacts: FounderContact[] }) {
  if (contacts.length === 0) return null;
  return (
    <section aria-label="Customers you write to" className="mb-6">
      <h2 className="mb-2 font-serif text-xl text-ink">Customers you write to</h2>
      <ul className="divide-y divide-line rounded-md border border-line">
        {contacts.map((contact) => (
          <li key={contact.person_id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <Avatar name={contact.name} />
            <div className="min-w-[12rem] flex-1">
              <Link
                href={`/messages/${contact.person_id}`}
                className="font-sans-semibold text-ink hover:underline"
              >
                {contact.customer.name}
              </Link>
              <p className="truncate text-sm text-ink-muted">
                {contact.named_buyer
                  ? [contact.name, contact.title].filter(Boolean).join(", ")
                  : "No buyer named"}
                {" · "}
                {contact.product_name}
              </p>
              {contact.subject ? (
                <p className="truncate text-sm text-ink">{contact.subject}</p>
              ) : null}
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge tone={TONE[contact.status]} dot>
                {statusLabel(contact.status) ?? "No message yet"}
              </Badge>
              <Link
                href={`/messages/${contact.person_id}`}
                className="text-sm underline underline-offset-4"
              >
                {contact.status === "none" ? "Write" : "Open"}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
