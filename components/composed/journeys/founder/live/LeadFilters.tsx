"use client";

import { Chip } from "@/components/ui/Chip";
import {
  matchesContact,
  matchesMessage,
  type ContactFilter,
  type Lead,
  type LeadFilters as Filters,
  type MessageFilter,
} from "@/lib/founder/leads";

const CONTACT: { id: ContactFilter; label: string }[] = [
  { id: "any", label: "Any contact" },
  { id: "found", label: "Contact found" },
  { id: "missing", label: "No contact yet" },
];

const MESSAGE: { id: MessageFilter; label: string }[] = [
  { id: "any", label: "Any message" },
  { id: "not_started", label: "Not started" },
  { id: "draft", label: "Draft" },
  { id: "sent", label: "Sent" },
  { id: "replied", label: "Replied" },
];

/** Two rows of chips: can we contact them, and how far the message has got. Each count is
 * what the list would show with that chip, given the other row. */
export function LeadFilters({
  leads,
  value,
  onChange,
}: {
  leads: Lead[];
  value: Filters;
  onChange: (next: Filters) => void;
}) {
  const row = <T extends string>(
    label: string,
    options: { id: T; label: string }[],
    count: (id: T) => number,
    selected: T,
    pick: (id: T) => void,
  ) => (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Chip key={option.id} selected={selected === option.id} onClick={() => pick(option.id)}>
          {option.label}
          <span className="ml-1.5 tabular-nums opacity-70">{count(option.id)}</span>
        </Chip>
      ))}
    </div>
  );

  return (
    <div className="grid gap-2">
      {row(
        "Filter by contact",
        CONTACT,
        (id) =>
          leads.filter((lead) => matchesContact(lead, id) && matchesMessage(lead, value.message))
            .length,
        value.contact,
        (contact) => onChange({ ...value, contact }),
      )}
      {row(
        "Filter by message",
        MESSAGE,
        (id) =>
          leads.filter((lead) => matchesMessage(lead, id) && matchesContact(lead, value.contact))
            .length,
        value.message,
        (message) => onChange({ ...value, message }),
      )}
    </div>
  );
}
