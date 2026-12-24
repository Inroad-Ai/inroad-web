import { Badge } from "@/components/ui/Badge";
import { evidenceChip, type EvidenceBadge } from "@/lib/outreach/evidence";

/** How much can be said to this person, so a message built on little is easy to spot. */
export function EvidenceChip({ evidence }: { evidence: EvidenceBadge | null | undefined }) {
  const chip = evidenceChip(evidence);
  if (!chip) return null;
  return (
    <span title={chip.title}>
      <Badge tone={chip.tone} dot>
        {chip.label}
      </Badge>
    </span>
  );
}
