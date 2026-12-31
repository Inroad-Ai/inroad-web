"use client";

import { useState, type ReactNode } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CardGrid } from "@/components/ui/CardGrid";
import { ListTools } from "@/components/ui/ListTools";
import { usePagination } from "@/hooks/usePagination";
import type { FounderRun } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";
import { foundSoFar } from "@/lib/founder/live";
import {
  backedCompetitors,
  filterInvestors,
  NO_INVESTOR_FILTERS,
  SEVERAL,
  type InvestorFilters,
} from "@/lib/founder/market-lists";
import { CARDS_PAGE, needsTools } from "@/lib/list-page";

import { InvestorsAside } from "../market/InvestorsAside";
import { SearchFoundNone } from "../market/SearchFoundNone";
import { InvestorCard } from "../shared/InvestorCard";
import { SearchNotes } from "../shared/SearchNotes";
import { SearchGate } from "./SearchGate";
import { SearchStrip } from "./SearchStrip";
import { StartConfirm } from "./StartConfirm";

/** Who funded the founder's competitors, each with the words and page that say so, and on the
 * right the ones who know this market best. */
function InvestorsList({
  run,
  actions,
  searchPicker = null,
  oneSearch = false,
  searching = false,
  showAll,
}: {
  run: FounderRun;
  actions?: ReactNode;
  searchPicker?: ReactNode;
  oneSearch?: boolean;
  searching?: boolean;
  showAll?: () => void;
}) {
  const [filters, setFilters] = useState(NO_INVESTOR_FILTERS);
  const set = (next: Partial<InvestorFilters>) => setFilters((now) => ({ ...now, ...next }));
  const investors = run.investors ?? [];
  const shown = filterInvestors(investors, filters);
  const pages = usePagination(shown, CARDS_PAGE, JSON.stringify(filters));
  const backed = backedCompetitors(investors);
  const several = investors.some((investor) => investor.backs.length > 1);
  const angels = investors.some((investor) => investor.kind === "angel");
  const readOn = listDate(run.finished_at ?? run.created_at);
  const changed = JSON.stringify(filters) !== JSON.stringify(NO_INVESTOR_FILTERS);
  const tools = needsTools(investors.length) ? (
    <ListTools
      find={{
        label: "Search investors",
        value: filters.query,
        onChange: (query) => set({ query }),
      }}
      filters={[
        ...(backed.length > 1
          ? [
              {
                id: "backs",
                label: "Who they back",
                value: filters.backs,
                options: [
                  { id: "all", label: "Backs any competitor" },
                  ...(several ? [{ id: SEVERAL, label: "Backs more than one" }] : []),
                  ...backed.map((name) => ({ id: name, label: `Backs ${name}` })),
                ],
                onChange: (id: string) => set({ backs: id }),
              },
            ]
          : []),
        ...(angels
          ? [
              {
                id: "kind",
                label: "Kind of investor",
                value: filters.kind,
                options: [
                  { id: "all", label: "Firms and angels" },
                  { id: "firm", label: "Firms" },
                  { id: "angel", label: "Angels" },
                ],
                onChange: (id: string) => set({ kind: id as InvestorFilters["kind"] }),
              },
            ]
          : []),
      ]}
      panel={{ result: `Show ${shown.length} ${shown.length === 1 ? "investor" : "investors"}` }}
      onClear={changed ? () => setFilters(NO_INVESTOR_FILTERS) : undefined}
    >
      {searchPicker}
    </ListTools>
  ) : (
    searchPicker
  );

  return (
    <ListPage
      title="Investors"
      icon="dollar"
      info={`Who funded your competitors, from funding news and investors' own portfolio pages${readOn ? `, ${readOn}` : ""}.`}
      actions={actions}
      above={
        <>
          <SearchNotes run={run} list="investors" />
          {searching ? (
            <SearchStrip
              run={run}
              heading={foundSoFar(investors.length, "investor", "investors")}
              tagline="New ones are added as they are found."
            />
          ) : null}
        </>
      }
      summary={
        investors.length
          ? `${investors.length} ${investors.length === 1 ? "investor backs" : "investors back"} your competitors`
          : undefined
      }
      tools={tools}
      pages={pages}
      aside={investors.length ? <InvestorsAside investors={investors} /> : null}
    >
      {shown.length ? (
        <CardGrid items={pages.pageItems} keyOf={(investor) => investor.name}>
          {(investor) => <InvestorCard investor={investor} />}
        </CardGrid>
      ) : investors.length ? (
        <NoMatch
          total={investors.length}
          many="investors"
          onClear={() => setFilters(NO_INVESTOR_FILTERS)}
        />
      ) : oneSearch ? (
        <SearchFoundNone showAll={showAll} />
      ) : (
        <EmptyBlock
          title="No investors yet"
          action={
            <Button href="/companies/competitors" size="sm" variant="quiet">
              See your competitors
            </Button>
          }
        >
          No funding news or portfolio page names an investor in your competitors.
        </EmptyBlock>
      )}
    </ListPage>
  );
}

export function LiveInvestorsPage() {
  return (
    <SearchGate title="Investors" bySearch whileRunning="investors">
      {({ target, run, searchPicker, oneSearch, searching, showAll, moving }) => (
        <InvestorsList
          key={run.run_id}
          run={run}
          actions={
            moving || !run.competitors?.length ? null : (
              <StartConfirm target={target} task="investors" />
            )
          }
          searchPicker={searchPicker}
          oneSearch={oneSearch}
          searching={searching}
          showAll={showAll}
        />
      )}
    </SearchGate>
  );
}
