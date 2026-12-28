import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Checkbox } from "@/components/ui/Checkbox";
import type { FounderContact } from "@/lib/api-client/client";
import { emailAction } from "@/lib/founder/emails";
import { statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const TONE: Record<ContactStatus, BadgeTone> = {
  none: "neutral",
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

export function EmailRow({
  contact,
  picked,
  onPick,
}: {
  contact: FounderContact;
  picked: boolean;
  onPick: (on: boolean) => void;
}) {
  const action = emailAction(contact.status, contact.person_id);
  return (
    <li
      className={`flex flex-wrap items-center gap-3 px-4 py-3 ${picked ? "bg-accent-subtle" : ""}`}
    >
      <span className="flex min-h-6 min-w-6 items-center justify-center">
        <Checkbox
          aria-label={`Pick ${contact.customer.name}`}
          checked={picked}
          onChange={(event) => onPick(event.target.checked)}
        />
      </span>
      <Avatar name={contact.named_buyer ? contact.name : contact.customer.name} />
      <div className="min-w-0 flex-1 basis-48">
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
          {contact.email ? ` · ${contact.email}` : " · No email yet"}
        </p>
        {contact.subject ? <p className="truncate text-sm text-ink">{contact.subject}</p> : null}
      </div>
      <div className="flex flex-col items-end gap-2">
        <Badge tone={TONE[contact.status]} dot>
          {statusLabel(contact.status) ?? "Not started"}
        </Badge>
        <Link href={action.href} className="text-sm underline underline-offset-4">
          {action.label}
        </Link>
      </div>
    </li>
  );
}
