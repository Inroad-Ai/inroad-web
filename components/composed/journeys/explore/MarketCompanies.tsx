"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Notice } from "@/components/ui/Notice";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs } from "@/components/ui/Tabs";
import { usePagination } from "@/hooks/usePagination";
import { downloadCsv } from "@/lib/csv";
import type { ExploreCompany, ExploreMarket } from "@/lib/data/explore";
import { countedLabel } from "@/lib/explore/company-facts";
import {
  companiesCsv,
  filterCompanies,
  NO_FILTERS,
  partsOf,
  sortCompanies,
  viewCounts,
  type CompanyFilters,
  type CompanySort,
  type CompanyView,
} from "@/lib/explore/company-list";

import { useSaved } from "./hooks";
import { MarketCompanyFilters } from "./MarketCompanyFilters";
import { MarketCompanyPanel } from "./MarketCompanyPanel";
import { MarketCompanyTable } from "./MarketCompanyTable";
import { watchItem } from "./WatchSwitch";

const PAGE_SIZE = 50;

function emptyText(watchView: boolean, watched: number | undefined) {
  if (watchView && watched === undefined)
    return {
      title: "The companies you watch are not here yet",
      body: "They show here once your saved list loads.",
      action: "See all companies",
    };
  if (watchView && watched === 0)
    return {
      title: "You do not watch a company yet",
      body: "Turn on Watch beside a company and its news shows on your Home.",
      action: "See all companies",
    };
  return {
    title: "Nothing passes these filters",
    body: "Take one away to see more companies.",
    action: "Take all filters away",
  };
}

export function MarketCompanies({ market }: { market: ExploreMarket }) {
  const { companies, slug } = market;
  const saved = useSaved();
  const parts = useMemo(() => partsOf(companies), [companies]);
  const asked = useSearchParams().get("part");
  const [filters, setFilters] = useState<CompanyFilters>({
    ...NO_FILTERS,
    part: parts.find((part) => part === asked) ?? NO_FILTERS.part,
  });
  const [sort, setSort] = useState<CompanySort>("newest");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const year = new Date().getUTCFullYear();
  const isWatched =
    saved.status === "ready" ? (c: ExploreCompany) => saved.isSaved(watchItem(c, slug).id) : null;
  const known = { year, isWatched };
  const counts = viewCounts(companies, known);
  const shown = sortCompanies(filterCompanies(companies, filters, known), sort);
  const paging = usePagination(shown, PAGE_SIZE);
  const open = companies.find((c) => c.key === openKey) ?? null;

  const change = (next: Partial<CompanyFilters>) => {
    setFilters((now) => ({ ...now, ...next }));
    paging.setPage(1);
  };

  const tabs: { id: CompanyView; label: string }[] = [
    { id: "watch", label: "You watch" },
    { id: "new", label: "New this year" },
    { id: "raised", label: "Raised money" },
    { id: "all", label: "All" },
  ];
  const nothing = emptyText(filters.view === "watch", counts.watch);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs
          items={tabs.map((t) => ({ ...t, count: counts[t.id] }))}
          activeId={filters.view}
          onChange={(id) => change({ view: id as CompanyView })}
        />
        <Button
          variant="quiet"
          size="md"
          className="sm:ml-auto"
          disabled={shown.length === 0}
          onClick={() => downloadCsv(`${slug}-companies.csv`, companiesCsv(shown, isWatched))}
        >
          Download this list
        </Button>
      </div>

      <MarketCompanyFilters
        parts={parts}
        filters={filters}
        sort={sort}
        onFilter={change}
        onSort={setSort}
      />

      {saved.status === "error" ? (
        <Notice boxed className="mb-4">
          We could not load the companies you watch.{" "}
          <button type="button" className="underline underline-offset-4" onClick={saved.reload}>
            Try again
          </button>
        </Notice>
      ) : null}

      <MarketCompanyTable
        companies={paging.pageItems}
        slug={slug}
        year={year}
        onOpen={(company) => setOpenKey(company.key)}
        empty={
          <EmptyBlock
            title={nothing.title}
            action={
              <Button variant="quiet" size="sm" onClick={() => change(NO_FILTERS)}>
                {nothing.action}
              </Button>
            }
          >
            {nothing.body}
          </EmptyBlock>
        }
      />
      <Pagination {...paging} onChange={paging.setPage} />

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
        <span>
          <b className="text-ink">{market.companiesTotal.toLocaleString("en-US")}</b>{" "}
          {market.companiesTotal === 1 ? "company" : "companies"}
        </span>
        <span>
          <b className="text-ink">{counts.new}</b> started in {year}
        </span>
        {counts.watch !== undefined ? (
          <span>
            <b className="text-ink">{counts.watch}</b> you watch
          </span>
        ) : null}
        <span className="sm:ml-auto">{countedLabel(market.readOn)}</span>
      </div>

      <Drawer
        open={open !== null}
        onClose={() => setOpenKey(null)}
        label={open?.name ?? "Company"}
        side="right"
      >
        {open ? (
          <MarketCompanyPanel company={open} slug={slug} onClose={() => setOpenKey(null)} />
        ) : null}
      </Drawer>
    </>
  );
}
