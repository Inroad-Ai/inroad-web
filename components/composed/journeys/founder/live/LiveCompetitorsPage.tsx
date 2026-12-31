"use client";

import { useMemo, useState, type ReactNode } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CardGrid } from "@/components/ui/CardGrid";
import { ListTools } from "@/components/ui/ListTools";
import { usePagination } from "@/hooks/usePagination";
import type { FounderRun } from "@/lib/api-client/client";
import { compareCompetitors } from "@/lib/founder/compare";
import { customerHref, listDate } from "@/lib/founder/customers";
import { foundSoFar } from "@/lib/founder/live";
import {
  competitorPlaces,
  filterCompetitors,
  NO_COMPETITOR_FILTERS,
  type CompetitorFilters,
} from "@/lib/founder/market-lists";
import { CARDS_PAGE, needsTools } from "@/lib/list-page";

import { CompetitorsAside } from "../market/CompetitorsAside";
import { SearchFoundNone } from "../market/SearchFoundNone";
import { CompetitorCard } from "../shared/CompetitorCard";
import { SearchNotes } from "../shared/SearchNotes";
import { SearchGate } from "./SearchGate";
import { SearchStrip } from "./SearchStrip";
import { StartConfirm } from "./StartConfirm";

/** The competitors on the left, and what they mean for the founder on the right. */
function CompetitorsList({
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
  const [filters, setFilters] = useState(NO_COMPETITOR_FILTERS);
  const set = (next: Partial<CompetitorFilters>) => setFilters((now) => ({ ...now, ...next }));
  const rows = useMemo(() => {
    const found = new Map((run.competitors ?? []).map((each) => [each.website, each]));
    return compareCompetitors(run, found.size).flatMap(({ website, theirs, funders }) => {
      const competitor = found.get(website);
      return competitor ? [{ competitor, theirs, funders }] : [];
    });
  }, [run]);
  const shown = filterCompetitors(rows, filters);
  const pages = usePagination(shown, CARDS_PAGE, JSON.stringify(filters));
  const places = competitorPlaces(rows);
  const readOn = listDate(run.finished_at ?? run.created_at);
  const changed = JSON.stringify(filters) !== JSON.stringify(NO_COMPETITOR_FILTERS);
  const tools = needsTools(rows.length) ? (
    <ListTools
      find={{
        label: "Search competitors",
        value: filters.query,
        onChange: (query) => set({ query }),
      }}
      filters={[
        {
          id: "show",
          label: "Which ones",
          value: filters.show,
          options: [
            { id: "all", label: "All competitors" },
            { id: "used", label: "Used by your companies" },
            { id: "funded", label: "With a known investor" },
          ],
          onChange: (id) => set({ show: id as CompetitorFilters["show"] }),
        },
        ...(places.length > 1
          ? [
              {
                id: "place",
                label: "Location",
                value: filters.place,
                options: [
                  { id: "all", label: "Any location" },
                  ...places.map((place) => ({ id: place, label: place })),
                ],
                onChange: (id: string) => set({ place: id }),
              },
            ]
          : []),
      ]}
      panel={{
        result: `Show ${shown.length} ${shown.length === 1 ? "competitor" : "competitors"}`,
      }}
      onClear={changed ? () => setFilters(NO_COMPETITOR_FILTERS) : undefined}
    >
      {searchPicker}
    </ListTools>
  ) : (
    searchPicker
  );

  return (
    <ListPage
      title="Competitors"
      icon="target"
      info={`Found on the web for ${run.product.name}${readOn ? `, ${readOn}` : ""}.`}
      actions={actions}
      above={
        <>
          <SearchNotes run={run} list="competitors" />
          {searching ? (
            <SearchStrip
              run={run}
              heading={foundSoFar(rows.length, "competitor", "competitors")}
              tagline="New ones are added as they are found."
            />
          ) : null}
        </>
      }
      summary={
        rows.length
          ? `${rows.length} ${rows.length === 1 ? "sells" : "sell"} something like ${run.product.name}`
          : undefined
      }
      tools={tools}
      pages={pages}
      aside={rows.length ? <CompetitorsAside runId={run.run_id} rows={rows} /> : null}
    >
      {shown.length ? (
        <CardGrid items={pages.pageItems} keyOf={(row) => row.competitor.website}>
          {({ competitor, theirs }) => (
            <CompetitorCard
              competitor={competitor}
              theirs={theirs}
              hrefOf={(customer) => customerHref(run.run_id, customer.rank)}
            />
          )}
        </CardGrid>
      ) : rows.length ? (
        <NoMatch
          total={rows.length}
          many="competitors"
          onClear={() => setFilters(NO_COMPETITOR_FILTERS)}
        />
      ) : oneSearch ? (
        <SearchFoundNone showAll={showAll} />
      ) : (
        <EmptyBlock
          title="No competitors yet"
          action={
            <Button href="/product?tab=details" size="sm" variant="quiet">
              Edit your product
            </Button>
          }
        >
          Check that your product&apos;s category uses the words a buyer would search for.
        </EmptyBlock>
      )}
    </ListPage>
  );
}

export function LiveCompetitorsPage() {
  return (
    <SearchGate title="Competitors" bySearch whileRunning="competitors">
      {({ target, run, searchPicker, oneSearch, searching, showAll, moving }) => (
        <CompetitorsList
          key={run.run_id}
          run={run}
          actions={moving ? null : <StartConfirm target={target} task="competitors" />}
          searchPicker={searchPicker}
          oneSearch={oneSearch}
          searching={searching}
          showAll={showAll}
        />
      )}
    </SearchGate>
  );
}
