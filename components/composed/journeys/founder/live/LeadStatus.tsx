import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { ContactState, Lead } from "@/lib/founder/leads";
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

/** The message status once one is started, otherwise whether the lead can be contacted. */
export function LeadStatus({ lead }: { lead: Lead }) {
  const status = lead.contact?.status ?? "none";
  if (status !== "none") {
    return (
      <Badge tone={MESSAGE_TONE[status]} dot>
        {statusLabel(status)}
      </Badge>
    );
  }
  const state = STATE[lead.state];
  return (
    <Badge tone={state.tone} dot>
      {state.label}
    </Badge>
  );
}
