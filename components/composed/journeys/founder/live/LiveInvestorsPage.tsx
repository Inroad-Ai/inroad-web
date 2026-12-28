"use client";

import { Button } from "@/components/ui/Button";
import type { ReactNode } from "react";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatStrip } from "@/components/ui/StatStrip";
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

const COLUMNS = [
  { key: "investor", label: "Investor" },
  { key: "backs", label: "Backs", className: "hidden md:table-cell" },
  { key: "proof", label: "Proof", plain: true },
];

function Backing({ investor }: { investor: FounderInvestor }) {
  return (
    <ul className="space-y-3 py-1">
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
  );
}

/** Who funded the founder's competitors, each with the words and page that say so. Investors
 * that back more competitors come first, as the search returns them. */
export function InvestorsList({
  run,
  searchPicker = null,
  oneSearch = false,
  showAll,
}: {
  run: FounderRun;
  searchPicker?: ReactNode;
  oneSearch?: boolean;
  showAll?: () => void;
}) {
  const investors = run.investors ?? [];
  const readOn = listDate(run.finished_at ?? run.created_at);
  const stats = investorStats(investors);

  return (
    <div>
      <PageHeader
        title="Investors"
        icon="dollar"
        info={`Who funded your competitors, from funding news and investors' own portfolio pages${readOn ? `, ${readOn}` : ""}.`}
      />
      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}
      {investors.length === 0 && oneSearch ? (
        <EmptyBlock
          title="This search found none"
          action={
            <Button size="sm" variant="quiet" onClick={showAll}>
              Show all searches
            </Button>
          }
        >
          Pick All searches under Show to see what every search found.
        </EmptyBlock>
      ) : investors.length === 0 ? (
        <EmptyBlock
          title="No investors found yet"
          action={
            <Button href="/companies/competitors" size="sm" variant="quiet">
              See your competitors
            </Button>
          }
        >
          No funding news or portfolio page named an investor in your competitors. Searches made
          before this feature did not look for investors; search again to look now.
        </EmptyBlock>
      ) : (
        <div className="grid gap-4">
          <StatStrip
            items={[
              { value: stats.investors, label: "Investors" },
              { value: stats.competitors, label: "Competitors with a known investor" },
              { value: stats.shared, label: "Back more than one competitor" },
            ]}
          />
          <DataTable
            columns={COLUMNS}
            rows={investors.map((investor) => ({
              id: investor.name,
              cells: {
                investor: (
                  <div className="flex items-center gap-3">
                    <CompanyLogo logoUrl={null} seed={investor.name} size="sm" />
                    <p className="break-words font-sans-semibold text-ink">{investor.name}</p>
                    {investor.kind === "angel" ? <Badge>Angel</Badge> : null}
                  </div>
                ),
                backs: <span className="text-ink-muted">{backsLine(investor)}</span>,
                proof: <Backing investor={investor} />,
              },
            }))}
          />
        </div>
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
