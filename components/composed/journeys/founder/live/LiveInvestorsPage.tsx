"use client";

import type { ReactNode } from "react";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Stat } from "@/components/ui/Stat";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderRun } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";
import {
  backsLine,
  investorStats,
  sourceLabel,
  type FounderInvestor,
} from "@/lib/founder/investors";

import { SearchGate } from "./SearchGate";

function InvestorTile({ investor }: { investor: FounderInvestor }) {
  return (
    <Card as="li" padding="sm" className="flex flex-col gap-4 md:flex-row">
      <div className="flex min-w-0 items-start gap-4 md:w-1/3 md:shrink-0">
        <CompanyLogo logoUrl={null} seed={investor.name} size="md" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="break-words font-sans-semibold text-ink">{investor.name}</h2>
            {investor.kind === "angel" ? <Badge>Angel</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-ink-muted">Backs {backsLine(investor)}</p>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-3 border-t border-line pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
        {investor.backs.map((backing) => (
          <li key={`${backing.competitor}-${backing.url}`} className="text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-sans-medium text-ink">{backing.competitor}</span>
              {backing.round ? <Badge tone="teal">{backing.round}</Badge> : null}
            </div>
            {backing.quote ? (
              <p className="mt-1 text-ink-muted">&ldquo;{backing.quote}&rdquo;</p>
            ) : null}
            <p className="mt-1 text-xs">
              <TextLink href={backing.url} external>
                {sourceLabel(backing)}
              </TextLink>
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Who funded the founder's competitors, each with the words and page that say so. Investors
 * that back more competitors come first, as the search returns them. */
export function InvestorsList({
  run,
  searchPicker = null,
  oneSearch = false,
}: {
  run: FounderRun;
  searchPicker?: ReactNode;
  oneSearch?: boolean;
}) {
  const investors = run.investors ?? [];
  const readOn = listDate(run.finished_at ?? run.created_at);
  const stats = investorStats(investors);

  return (
    <div>
      <PageTitle
        title="Investors"
        sub={`Who funded your competitors, from funding news and investors' own portfolio pages${readOn ? `, ${readOn}` : ""}.`}
      />
      <p className="-mt-2 mb-5 text-sm">
        <TextLink href="/research">Back to Discover</TextLink>
      </p>
      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}
      {investors.length === 0 && oneSearch ? (
        <EmptyBlock title="This search found none">
          Pick All searches under Show to see what every search found.
        </EmptyBlock>
      ) : investors.length === 0 ? (
        <EmptyBlock title="No investors found yet">
          No funding news or portfolio page named an investor in your competitors. Searches made
          before this feature did not look for investors; search again to look now.
        </EmptyBlock>
      ) : (
        <>
          <Card className="mb-6 grid grid-cols-3 gap-4">
            <Stat value={stats.investors} label="Investors" />
            <Stat value={stats.competitors} label="Competitors with a known investor" />
            <Stat value={stats.shared} label="Back more than one competitor" />
          </Card>
          <ul className="space-y-3">
            {investors.map((investor) => (
              <InvestorTile key={investor.name} investor={investor} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function LiveInvestorsPage() {
  return (
    <SearchGate title="Investors" bySearch>
      {({ run, searchPicker, oneSearch }) => (
        <InvestorsList
          key={run.run_id}
          run={run}
          searchPicker={searchPicker}
          oneSearch={oneSearch}
        />
      )}
    </SearchGate>
  );
}
