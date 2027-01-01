import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { ItemCard } from "@/components/ui/ItemCard";
import { Ic } from "@/components/ui/kit";
import type { ExploreIndustry } from "@/lib/data/explore";
import { counted } from "@/lib/explore/lists";

export function IndustryCard({ industry, mine }: { industry: ExploreIndustry; mine: boolean }) {
  const parts = industry.subAreas.slice(0, 3).map((a) => a.name);
  return (
    // The link covers the card, so all of it opens the industry.
    <div className="group relative h-full">
      <ItemCard
        tone={mine ? "accent" : "plain"}
        title={
          <Link
            href={`/explore/${industry.slug}`}
            className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:underline-offset-4"
          >
            {industry.name}
          </Link>
        }
        sub={counted(industry.companiesTotal, "company", "companies")}
        corner={
          mine ? (
            <Badge tone="teal">Your goal</Badge>
          ) : (
            <span aria-hidden className="text-ink-muted group-hover:text-ink">
              <Ic n="arrow" size="s" />
            </span>
          )
        }
      >
        <p className="mt-2 line-clamp-2 text-ink-muted">
          {parts.length ? parts.join(", ") : industry.blurb}
        </p>
      </ItemCard>
    </div>
  );
}
