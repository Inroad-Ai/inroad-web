import { OUTCOME_LABEL } from "@/lib/outcomes";
import type { PersonOutcome } from "@/lib/types";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

const TONE: Record<PersonOutcome, BadgeTone> = {
  bounced: "rose",
  wrong_person: "warning",
  no_reply: "neutral",
};

/** The outcome next to the stage; nothing when none is set. */
export function OutcomeBadge({ outcome }: { outcome: PersonOutcome | null | undefined }) {
  if (!outcome) return null;
  return <Badge tone={TONE[outcome]}>{OUTCOME_LABEL[outcome]}</Badge>;
}
