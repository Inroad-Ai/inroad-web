import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { FIT_LABEL, type FitRating } from "@/lib/founder/fit";

const TONE: Record<FitRating, BadgeTone> = {
  strong: "success",
  good: "teal",
  partial: "warning",
};

export function FitBadge({ rating }: { rating: FitRating }) {
  return (
    <Badge tone={TONE[rating]}>
      <span className="sr-only">Fit: </span>
      {FIT_LABEL[rating]}
    </Badge>
  );
}
