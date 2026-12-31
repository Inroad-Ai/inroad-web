"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderRun } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";
import { backsLine, sourceLabel, type FounderInvestor } from "@/lib/founder/investors";
import { foundSoFar } from "@/lib/founder/live";

import { SearchGate } from "./SearchGate";
import { SearchStrip } from "./SearchStrip";

const MOST_SHOWN = 5;

function InvestorCard({ investor }: { investor: FounderInvestor }) {
  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-4 text-sm shadow-sm">
      <div className="flex items-center gap-3">
        <CompanyLogo logoUrl={null} seed={investor.name} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-sans-semibold text-ink">{investor.name}</h3>
          <p className="text-ink-muted">{`Backs ${backsLine(investor)}`}</p>
        </div>
        {investor.kind === "angel" ? <Badge>Angel</Badge> : null}
      </div>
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
    </article>
  );
}

/** Who funded the founder's competitors, each with the words and page that say so, and on the
 * right the ones who know this market best. */
export function InvestorsList({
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
  const investors = run.investors ?? [];
  const readOn = listDate(run.finished_at ?? run.created_at);
  const shared = investors.filter((investor) => investor.backs.length > 1);
  const backed = [...new Set(investors.flatMap((i) => i.backs.map((b) => b.competitor)))];
  const know = (shared.length ? shared : investors).slice(0, MOST_SHOWN);

  return (
    <div>
      <PageHeader
        title="Investors"
        icon="dollar"
        info={`Who funded your competitors, from funding news and investors' own portfolio pages${readOn ? `, ${readOn}` : ""}.`}
      />
      {searchPicker ? <div className="mb-5">{searchPicker}</div> : null}
      {searching ? (
        <div className="mb-4">
          <SearchStrip
            run={run}
            heading={foundSoFar(investors.length, "investor", "investors")}
            tagline="New ones are added as they are found."
          />
        </div>
      ) : null}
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
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-main-side">
          <section aria-label="Investors">
            <h2 className="mb-3 text-lg font-sans-semibold text-ink">
              {`${investors.length} ${investors.length === 1 ? "investor backs" : "investors back"} your competitors`}
            </h2>
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {investors.map((investor, index) => (
                <li
                  key={investor.name}
                  className="min-w-0 animate-fade-up"
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <InvestorCard investor={investor} />
                </li>
              ))}
            </ul>
          </section>
          <aside className="grid min-w-0 grid-cols-1 gap-4">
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
              <p className="text-sm text-ink-muted">{backed.join(", ")}</p>
              <Button href="/companies/competitors" size="sm" variant="quiet" className="mt-3">
                See competitors
              </Button>
            </Panel>
          </aside>
        </div>
      )}
    </div>
  );
}

export function LiveInvestorsPage() {
  return (
    <SearchGate title="Investors" bySearch whileRunning="investors">
      {({ run, searchPicker, oneSearch, searching, showAll }) => (
        <InvestorsList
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
