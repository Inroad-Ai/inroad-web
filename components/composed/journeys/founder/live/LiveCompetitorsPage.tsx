"use client";

import { Button } from "@/components/ui/Button";
import type { ReactNode } from "react";
import Link from "next/link";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatStrip } from "@/components/ui/StatStrip";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";
import { customersOf } from "@/lib/founder/competitors";
import { customerHref, domainOf, listDate } from "@/lib/founder/customers";

import { CompetitorCompare } from "../report/CompetitorCompare";
import { SearchGate } from "./SearchGate";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const COLUMNS = [
  { key: "competitor", label: "Competitor" },
  { key: "about", label: "What they do", plain: true },
  { key: "uses", label: "Your companies that use them" },
];

function Theirs({ theirs, runId }: { theirs: FounderCustomer[]; runId: string }) {
  if (theirs.length === 0) {
    return <span className="text-xs text-ink-muted">No customer list on their site.</span>;
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {theirs.map((customer) => (
        <li key={customer.rank}>
          <Link
            href={customerHref(runId, customer.rank)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong py-1 pl-1 pr-2.5 text-xs text-ink touch:min-h-11 hover:bg-surface-raised"
          >
            <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="xs" />
            {customer.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** One row per competitor: who they are, what they do, and which of your companies their own
 * customer page lists. Competitors with customers on record come first. */
export function CompetitorsList({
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
  const competitors = run.competitors ?? [];
  const customers = run.customers ?? [];
  const readOn = listDate(run.finished_at ?? run.created_at);
  const rows = competitors
    .map((competitor) => ({ competitor, theirs: customersOf(competitor, customers) }))
    .sort((a, b) => b.theirs.length - a.theirs.length);
  const withList = rows.filter((row) => row.theirs.length > 0).length;
  const viaThem = new Set(rows.flatMap((row) => row.theirs.map((c) => c.rank))).size;

  return (
    <div>
      <PageHeader
        title="Competitors"
        icon="target"
        info={`Found on the web for ${run.product.name}${readOn ? `, ${readOn}` : ""}.`}
      />
      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}
      {competitors.length === 0 && oneSearch ? (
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
      ) : competitors.length === 0 ? (
        <EmptyBlock
          title="No competitors found"
          action={
            <Button href="/product" size="sm" variant="quiet">
              Edit your product
            </Button>
          }
        >
          Check that your product&apos;s category uses the words a buyer would search for.
        </EmptyBlock>
      ) : (
        <div className="grid gap-4">
          <StatStrip
            items={[
              { value: competitors.length, label: "Competitors" },
              { value: withList, label: "List their customers on their site" },
              { value: viaThem, label: "Of your companies are their customers" },
            ]}
          />
          <CompetitorCompare run={run} />
          <DataTable
            columns={COLUMNS}
            rows={rows.map(({ competitor, theirs }) => {
              const site = bare(competitor.website);
              return {
                id: competitor.website,
                cells: {
                  competitor: (
                    <div className="flex items-center gap-3">
                      <CompanyLogo logoUrl={null} seed={competitor.name} size="sm" />
                      <div className="min-w-0">
                        <p className="break-words font-sans-semibold text-ink">{competitor.name}</p>
                        <span className="text-xs">
                          <TextLink href={competitor.website} external>
                            {site === competitor.name ? "Visit site" : site}
                          </TextLink>
                        </span>
                      </div>
                    </div>
                  ),
                  about: (
                    <p className="line-clamp-3 max-w-md text-ink-muted sm:line-clamp-2">
                      {competitor.about || "We could not read what they do."}
                    </p>
                  ),
                  uses: <Theirs theirs={theirs} runId={run.run_id} />,
                },
              };
            })}
          />
        </div>
      )}
    </div>
  );
}

export function LiveCompetitorsPage() {
  return (
    <SearchGate title="Competitors" bySearch>
      {({ run, searchPicker, oneSearch }) => (
        <CompetitorsList
          key={run.run_id}
          run={run}
          searchPicker={searchPicker}
          oneSearch={oneSearch}
        />
      )}
    </SearchGate>
  );
}
