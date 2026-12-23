"use client";

import { Chip } from "@/components/ui/Chip";
import type { ContactFilter, Lead } from "@/lib/founder/leads";

const OPTIONS: { id: ContactFilter; label: string }[] = [
  { id: "any", label: "All" },
  { id: "ready", label: "Ready to contact" },
  { id: "unsure", label: "Email unsure" },
  { id: "none", label: "No contact yet" },
];

/** One row of chips: which leads can be contacted. */
export function LeadFilters({
  leads,
  value,
  onChange,
}: {
  leads: Lead[];
  value: ContactFilter;
  onChange: (next: ContactFilter) => void;
}) {
  return (
    <div role="group" aria-label="Filter by contact" className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => (
        <Chip key={option.id} selected={value === option.id} onClick={() => onChange(option.id)}>
          {option.label}
          <span className="ml-1.5 tabular-nums opacity-70">
            {option.id === "any"
              ? leads.length
              : leads.filter((lead) => lead.state === option.id).length}
          </span>
        </Chip>
      ))}
    </div>
  );
}
