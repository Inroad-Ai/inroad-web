import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { ContactState, Lead } from "@/lib/founder/leads";
import type { Reached } from "@/lib/founder/outcomes";
import { statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const STATE: Record<ContactState, { label: string; tone: BadgeTone }> = {
  ready: { label: "Ready", tone: "success" },
  unsure: { label: "Email unsure", tone: "warning" },
  none: { label: "No contact yet", tone: "neutral" },
};

const MESSAGE_TONE: Record<Exclude<ContactStatus, "none">, BadgeTone> = {
  draft: "amber",
  scheduled: "teal",
  sent: "success",
  contacted: "success",
  replied: "teal",
};

const REACHED: Record<Reached, { label: string; tone: BadgeTone }> = {
  call: { label: "Call booked", tone: "teal" },
  customer: { label: "Customer", tone: "success" },
};

/** A call or a yes first, then the message status, else whether the lead can be contacted. */
export function LeadStatus({ lead }: { lead: Lead & { reached?: Reached | null } }) {
  if (lead.reached) {
    return (
      <Badge tone={REACHED[lead.reached].tone} dot>
        {REACHED[lead.reached].label}
      </Badge>
    );
  }
  const status = lead.contact?.status ?? "none";
  if (status !== "none") {
    return (
      <Badge tone={MESSAGE_TONE[status]} dot>
        {statusLabel(status)}
      </Badge>
    );
  }
  // With nobody named, "Ready" would read as if a person were: it is the company
  // that can be reached, by its page or phone.
  const state =
    lead.state === "ready" && !lead.customer.contact.person && !lead.contact
      ? { label: "Company contact", tone: STATE.ready.tone }
      : STATE[lead.state];
  return (
    <Badge tone={state.tone} dot>
      {state.label}
    </Badge>
  );
}
