import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Panel } from "@/components/ui/Panel";
import type { FounderInvestor } from "@/lib/founder/investors";
import { backedCompetitors } from "@/lib/founder/market-lists";

const MOST_SHOWN = 5;

/** The investors who know this market best, and which competitors have money behind them. */
export function InvestorsAside({ investors }: { investors: FounderInvestor[] }) {
  const shared = investors.filter((investor) => investor.backs.length > 1);
  const know = (shared.length ? shared : investors).slice(0, MOST_SHOWN);
  return (
    <>
      <Panel title="They know your market" tone="accent">
        <p className="text-sm text-ink">
          {shared.length
            ? "These back more than one of your competitors, so they understand what you sell."
            : "Each of these has already put money into a product like yours."}
        </p>
        <ul className="mt-3 grid gap-2 text-sm">
          {know.map((investor) => (
            <li key={investor.name} className="flex items-center gap-2">
              <CompanyLogo logoUrl={null} seed={investor.name} size="xs" />
              <span className="min-w-0 truncate text-ink">{investor.name}</span>
              <span className="ml-auto shrink-0 text-xs text-ink-muted">
                {`Backs ${investor.backs.length}`}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Competitors with money behind them">
        <p className="text-sm text-ink-muted">{backedCompetitors(investors).join(", ")}</p>
        <Button href="/companies/competitors" size="sm" variant="quiet" className="mt-3">
          See competitors
        </Button>
      </Panel>
    </>
  );
}
