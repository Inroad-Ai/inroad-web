"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Card } from "@/components/ui/Card";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Stat } from "@/components/ui/Stat";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";
import { customersOf, type FounderCompetitor } from "@/lib/founder/competitors";
import { customerHref, domainOf, listDate } from "@/lib/founder/customers";

import { SearchGate } from "./SearchGate";

const bare = (site: string) => site.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

function CompetitorTile({
  competitor,
  theirs,
  runId,
}: {
  competitor: FounderCompetitor;
  theirs: FounderCustomer[];
  runId: string;
}) {
  const site = bare(competitor.website);
  return (
    <Card as="li" padding="sm" className="flex flex-col gap-4 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <CompanyLogo logoUrl={null} seed={competitor.name} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2 className="break-words font-sans-semibold text-ink">{competitor.name}</h2>
            <span className="text-xs">
              <TextLink href={competitor.website} external>
                {site === competitor.name ? "Visit site" : site}
              </TextLink>
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-muted">
            {competitor.about || "What they do was not found."}
          </p>
        </div>
      </div>
      <div className="border-t border-line pt-3 md:w-1/3 md:shrink-0 md:border-l md:border-t-0 md:pl-4 md:pt-0">
        {theirs.length > 0 ? (
          <>
            <p className="text-xs text-ink-muted">
              {theirs.length === 1
                ? "1 of your leads is their customer"
                : `${theirs.length} of your leads are their customers`}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {theirs.map((customer) => (
                <li key={customer.rank}>
                  <Link
                    href={customerHref(runId, customer.rank)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line-strong py-1 pl-1 pr-2.5 text-xs text-ink hover:bg-surface-raised"
                  >
                    <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="xs" />
                    {customer.name}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-xs text-ink-faint">No customer list on their site.</p>
        )}
      </div>
    </Card>
  );
}

/** One tile per competitor: who they are, what they do, and which of your leads their own
 * customer page lists. Competitors with customers on record come first. */
export function CompetitorsList({
  run,
  searchPicker = null,
  oneSearch = false,
}: {
  run: FounderRun;
  searchPicker?: ReactNode;
  oneSearch?: boolean;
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
      <PageTitle
        title="Competitors"
        sub={`Found on the web for ${run.product.name}${readOn ? `, ${readOn}` : ""}.`}
      />
      <p className="-mt-2 mb-5 text-sm">
        <TextLink href="/research">Back to Discover</TextLink>
      </p>
      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}
      {competitors.length === 0 && oneSearch ? (
        <EmptyBlock title="This search found none">
          Pick All searches under Show to see what every search found.
        </EmptyBlock>
      ) : competitors.length === 0 ? (
        <EmptyBlock title="No competitors found">
          Check that your product&apos;s category uses the words a buyer would search for.
        </EmptyBlock>
      ) : (
        <>
          <Card className="mb-6 grid grid-cols-3 gap-4">
            <Stat value={competitors.length} label="Competitors" />
            <Stat value={withList} label="Show their customers" />
            <Stat value={viaThem} label="Of your leads found through them" />
          </Card>
          <ul className="space-y-3">
            {rows.map(({ competitor, theirs }) => (
              <CompetitorTile
                key={competitor.website}
                competitor={competitor}
                theirs={theirs}
                runId={run.run_id}
              />
            ))}
          </ul>
        </>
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
