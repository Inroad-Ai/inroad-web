"use client";

import { Chip } from "@/components/ui/Chip";
import { leadBucket, type ContactFilter, type Lead } from "@/lib/founder/leads";

/** The same words the Status column uses, so a chip shows exactly the rows with that status. */
const OPTIONS: { id: ContactFilter; label: string; always?: boolean }[] = [
  { id: "any", label: "All", always: true },
  { id: "ready", label: "Ready to contact", always: true },
  { id: "unsure", label: "Email unsure", always: true },
  { id: "none", label: "No contact yet", always: true },
  { id: "draft", label: "Draft" },
  { id: "sent", label: "Sent" },
  { id: "replied", label: "Replied" },
];

/** One row of chips: leads by their status. */
export function LeadFilters({
  leads,
  value,
  onChange,
}: {
  leads: Lead[];
  value: ContactFilter;
  onChange: (next: ContactFilter) => void;
}) {
  const count = (id: ContactFilter) =>
    id === "any" ? leads.length : leads.filter((lead) => leadBucket(lead) === id).length;
  return (
    <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
      {OPTIONS.filter((o) => o.always || o.id === value || count(o.id) > 0).map((option) => (
        <Chip key={option.id} selected={value === option.id} onClick={() => onChange(option.id)}>
          {option.label}
          <span className="ml-1.5 tabular-nums opacity-70">{count(option.id)}</span>
        </Chip>
      ))}
    </div>
  );
}
