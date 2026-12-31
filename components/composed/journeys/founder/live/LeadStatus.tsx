import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { companyContactLabel, type ContactState, type Lead } from "@/lib/founder/leads";
import type { Reached } from "@/lib/founder/outcomes";
import { statusLabel, type ContactStatus } from "@/lib/founder/outreach";

const STATE: Record<ContactState, { label: string; tone: BadgeTone }> = {
  ready: { label: "Email found", tone: "success" },
  unsure: { label: "Email not checked", tone: "warning" },
  company: { label: "Contact page only", tone: "neutral" },
  none: { label: "No way to reach yet", tone: "neutral" },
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
  const { tone, label } = STATE[lead.state];
  return (
    <Badge tone={tone} dot>
      {lead.state === "company" ? companyContactLabel(lead.customer) : label}
    </Badge>
  );
}
