import { Badge, type BadgeTone } from "@/components/ui/Badge";
import type { MessageStatus } from "@/lib/workspace/types";

const TONE: Record<MessageStatus, BadgeTone> = {
  Draft: "neutral",
  "Ready for review": "amber",
  Approved: "teal",
  Scheduled: "teal",
  Sent: "neutral",
  Replied: "success",
  "Follow-up due": "warning",
  Bounced: "rose",
  Stopped: "neutral",
};

export function StatusTag({ status }: { status: MessageStatus }) {
  return (
    <Badge tone={TONE[status]} dot>
      {status}
    </Badge>
  );
}
