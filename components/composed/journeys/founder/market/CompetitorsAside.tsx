import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { companyKey, customerHref, domainOf } from "@/lib/founder/customers";
import { foundWho, logoOf } from "@/lib/founder/facts";
import type { CompetitorRow } from "@/lib/founder/market-lists";

const MOST_SHOWN = 5;

/** Companies that already pay for something like this, which is the best reason to write. */
function AlreadyBuy({ runId, customers }: { runId: string; customers: FounderCustomer[] }) {
  if (!customers.length) {
    return (
      <Panel title="Who already uses them">
        <p className="text-sm text-ink-muted">
          None of your companies is named on their customer pages yet. Your best matches are on
          Companies.
        </p>
        <Button href="/companies" size="sm" variant="quiet" className="mt-3">
          See your best matches
        </Button>
      </Panel>
    );
  }
  return (
    <Panel title="Start with these" tone="accent">
      <p className="text-sm text-ink">
        {`${customers.length} of your companies already ${customers.length === 1 ? "pays" : "pay"} for something like yours.`}
      </p>
      <ul className="mt-3 grid gap-3">
        {customers.slice(0, MOST_SHOWN).map((customer) => (
          <li key={companyKey(customer)} className="flex items-center gap-3 text-sm">
            <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="sm" />
            <div className="min-w-0 flex-1">
              <TextLink href={customerHref(runId, customer.rank)}>{customer.name}</TextLink>
              <p className="truncate text-xs text-ink-muted">
                {foundWho(customer) ?? "Nobody named yet"}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** What the competitors mean for the founder: who already pays, and who funded them. */
export function CompetitorsAside({ runId, rows }: { runId: string; rows: CompetitorRow[] }) {
  const ofThem = new Map(rows.flatMap((row) => row.theirs.map((c) => [companyKey(c), c] as const)));
  const backed = rows.filter((row) => row.funders.length);
  return (
    <>
      <AlreadyBuy runId={runId} customers={[...ofThem.values()]} />
      {backed.length ? (
        <Panel
          title="Who funds them"
          action={
            <Button href="/companies/investors" size="xs" variant="quiet">
              See investors
            </Button>
          }
        >
          <dl className="grid gap-3 text-sm">
            {backed.slice(0, MOST_SHOWN).map(({ competitor, funders }) => (
              <div key={competitor.website}>
                <dt className="font-sans-semibold text-ink">{competitor.name}</dt>
                <dd className="line-clamp-2 text-ink-muted">{funders.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      ) : null}
    </>
  );
}
