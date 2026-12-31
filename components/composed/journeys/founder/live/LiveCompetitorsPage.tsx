"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";
import { compareCompetitors } from "@/lib/founder/compare";
import { customersOf } from "@/lib/founder/competitors";
import { companyKey, customerHref, domainOf, listDate } from "@/lib/founder/customers";
import { logoOf, foundWho } from "@/lib/founder/facts";
import { foundSoFar } from "@/lib/founder/live";

import { CompetitorCard } from "../shared/CompetitorCard";
import { SearchGate } from "./SearchGate";
import { SearchStrip } from "./SearchStrip";

const MOST_SHOWN = 5;

/** Companies that already pay for something like this, which is the best reason to write. */
function AlreadyBuy({ run, customers }: { run: FounderRun; customers: FounderCustomer[] }) {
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
              <TextLink href={customerHref(run.run_id, customer.rank)}>{customer.name}</TextLink>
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

/** Who funded them, from the same search. */
function Backers({ run }: { run: FounderRun }) {
  const backed = compareCompetitors(run, run.competitors?.length).filter((c) => c.funders.length);
  if (!backed.length) return null;
  return (
    <Panel
      title="Who funds them"
      action={
        <Button href="/companies/investors" size="xs" variant="quiet">
          See investors
        </Button>
      }
    >
      <dl className="grid gap-3 text-sm">
        {backed.slice(0, MOST_SHOWN).map((item) => (
          <div key={item.website}>
            <dt className="font-sans-semibold text-ink">{item.name}</dt>
            <dd className="line-clamp-2 text-ink-muted">{item.funders.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

/** The competitors on the left, and what they mean for the founder on the right. */
export function CompetitorsList({
  run,
  searchPicker = null,
  oneSearch = false,
  searching = false,
  showAll,
}: {
  run: FounderRun;
  searchPicker?: ReactNode;
  oneSearch?: boolean;
  searching?: boolean;
  showAll?: () => void;
}) {
  const customers = run.customers ?? [];
  const readOn = listDate(run.finished_at ?? run.created_at);
  const rows = (run.competitors ?? [])
    .map((competitor) => ({ competitor, theirs: customersOf(competitor, customers) }))
    .sort((a, b) => b.theirs.length - a.theirs.length);
  const ofThem = new Map(rows.flatMap((row) => row.theirs.map((c) => [companyKey(c), c] as const)));

  return (
    <div>
      <PageHeader
        title="Competitors"
        icon="target"
        info={`Found on the web for ${run.product.name}${readOn ? `, ${readOn}` : ""}.`}
      />
      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}
      {searching ? (
        <div className="mb-4">
          <SearchStrip
            run={run}
            heading={foundSoFar(rows.length, "competitor", "competitors")}
            tagline="New ones are added as they are found."
          />
        </div>
      ) : null}
      {rows.length === 0 && oneSearch ? (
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
      ) : rows.length === 0 ? (
        <EmptyBlock
          title="No competitors found"
          action={
            <Button href="/product?tab=details" size="sm" variant="quiet">
              Edit your product
            </Button>
          }
        >
          Check that your product&apos;s category uses the words a buyer would search for.
        </EmptyBlock>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-main-side">
          <section aria-label="Competitors">
            <h2 className="mb-3 text-lg font-sans-semibold text-ink">
              {`${rows.length} ${rows.length === 1 ? "sells" : "sell"} something like ${run.product.name}`}
            </h2>
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {rows.map(({ competitor, theirs }, index) => (
                <li
                  key={competitor.website}
                  className="min-w-0 animate-fade-up"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <CompetitorCard
                    competitor={competitor}
                    theirs={theirs}
                    hrefOf={(customer) => customerHref(run.run_id, customer.rank)}
                  />
                </li>
              ))}
            </ul>
          </section>
          <aside className="grid min-w-0 grid-cols-1 gap-4">
            <AlreadyBuy run={run} customers={[...ofThem.values()]} />
            <Backers run={run} />
          </aside>
        </div>
      )}
    </div>
  );
}

export function LiveCompetitorsPage() {
  return (
    <SearchGate title="Competitors" bySearch whileRunning="competitors">
      {({ run, searchPicker, oneSearch, searching, showAll }) => (
        <CompetitorsList
          key={run.run_id}
          run={run}
          searchPicker={searchPicker}
          oneSearch={oneSearch}
          searching={searching}
          showAll={showAll}
        />
      )}
    </SearchGate>
  );
}
