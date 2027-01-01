import { Badge, type BadgeTone } from "@/components/ui/Badge";

const TONES: Partial<Record<string, BadgeTone>> = { Funding: "amber", Hiring: "teal" };

export function KindBadge({ kind }: { kind: string }) {
  return <Badge tone={TONES[kind] ?? "neutral"}>{kind}</Badge>;
}
