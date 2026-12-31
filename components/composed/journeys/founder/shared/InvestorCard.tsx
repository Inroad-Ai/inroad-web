import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ItemCard } from "@/components/ui/ItemCard";
import { TextLink } from "@/components/ui/TextLink";
import { backsLine, sourceLabel, type FounderInvestor } from "@/lib/founder/investors";

/** One investor, and each competitor they back with the words and the page that say so. */
export function InvestorCard({ investor }: { investor: FounderInvestor }) {
  return (
    <ItemCard
      lead={<CompanyLogo logoUrl={null} seed={investor.name} size="md" />}
      title={investor.name}
      sub={`Backs ${backsLine(investor)}`}
      corner={investor.kind === "angel" ? <Badge>Angel</Badge> : null}
    >
      <ul className="mt-3 grid gap-3 border-t border-line pt-3">
        {investor.backs.map((backing) => (
          <li key={`${backing.competitor}-${backing.url}`}>
            <p className="flex flex-wrap items-center gap-2 font-sans-medium text-ink">
              {backing.competitor}
              {backing.round ? <Badge tone="teal">{backing.round}</Badge> : null}
            </p>
            {backing.quote ? (
              <p className="mt-1 line-clamp-3 text-ink-muted">&ldquo;{backing.quote}&rdquo;</p>
            ) : null}
            <p className="mt-1 text-xs">
              <TextLink href={backing.url} external>
                {sourceLabel(backing)}
              </TextLink>
            </p>
          </li>
        ))}
      </ul>
    </ItemCard>
  );
}
