"use client";

import { Tabs } from "@/components/ui/Tabs";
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

/** One row of tabs: companies by their status. */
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
  const visible = OPTIONS.filter((o) => o.always || o.id === value || count(o.id) > 0);
  return (
    <div className="max-w-full overflow-x-auto">
      <Tabs
        items={visible.map((o) => ({ id: o.id, label: o.label, count: count(o.id) }))}
        activeId={value}
        onChange={(id) => onChange(id as ContactFilter)}
      />
    </div>
  );
}
