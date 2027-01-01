import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { FIT_LABEL, type FitRating } from "@/lib/founder/fit";

const TONE: Record<FitRating, BadgeTone> = {
  strong: "success",
  good: "teal",
  partial: "neutral",
  unclear: "neutral",
};

export function FitBadge({ rating }: { rating: FitRating }) {
  return <Badge tone={TONE[rating]}>{FIT_LABEL[rating]}</Badge>;
}
