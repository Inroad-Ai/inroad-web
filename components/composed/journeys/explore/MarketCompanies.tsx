"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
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
} from "@/lib/explore/company-list";
import { counted } from "@/lib/explore/lists";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { useSaved } from "./hooks";
import type { PageName } from "./industry";
import { MarketCompanyFilters } from "./MarketCompanyFilters";
import { MarketCompanyPanel } from "./MarketCompanyPanel";
import { MarketCompanyTable } from "./MarketCompanyTable";
import { watchItem } from "./WatchSwitch";

export function MarketCompanies({ market, page }: { market: ExploreMarket; page: PageName }) {
  const { companies, slug, name } = market;
  const saved = useSaved();
  const asked = useSearchParams().get("part");
  const [filters, setFilters] = useState<CompanyFilters>({
    ...NO_FILTERS,
    part: partsOf(companies).find((part) => part === asked) ?? NO_FILTERS.part,
  });
  const [sort, setSort] = useState<CompanySort>("newest");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const year = new Date().getUTCFullYear();
  const isWatched =
    saved.status === "ready" ? (c: ExploreCompany) => saved.isSaved(watchItem(c, slug).id) : null;
  const known = { year, isWatched };
  const counts = viewCounts(companies, known);
  const shown = sortCompanies(filterCompanies(companies, filters, known), sort);
  const pages = usePagination(shown, ROWS_PAGE, JSON.stringify([filters, sort]));
  const open = companies.find((c) => c.key === openKey) ?? null;
  const narrowed = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);
  const clear = () => setFilters(NO_FILTERS);
  const facts = [
    counts.new ? `${counts.new} started in ${year}` : "",
    counts.watch ? `${counts.watch} you watch` : "",
  ].filter(Boolean);

  return (
    <>
      <ListPage
        {...page}
        info="Companies that show where the market goes. A dash means we did not find that fact."
        actions={
          companies.length ? (
            <Button
              variant="quiet"
              size="sm"
              disabled={shown.length === 0}
              onClick={() => downloadCsv(`${slug}-companies.csv`, companiesCsv(shown, isWatched))}
            >
              Download this list
            </Button>
          ) : null
        }
        above={
          saved.status === "error" ? (
            <Notice boxed>
              We could not load the companies you watch.{" "}
              <button type="button" className="underline underline-offset-4" onClick={saved.reload}>
                Try again
              </button>
            </Notice>
          ) : null
        }
        summary={
          companies.length ? counted(market.companiesTotal, "company", "companies") : undefined
        }
        detail={facts.join(", ") || undefined}
        tools={
          needsTools(companies.length) ? (
            <MarketCompanyFilters
              companies={companies}
              known={known}
              shown={shown.length}
              filters={filters}
              sort={sort}
              onFilter={(next) => setFilters((now) => ({ ...now, ...next }))}
              onSort={setSort}
              onClear={narrowed ? clear : undefined}
            />
          ) : null
        }
        pages={pages}
        below={
          companies.length ? (
            <p className="text-sm text-ink-muted">{countedLabel(market.readOn)}</p>
          ) : null
        }
      >
        {shown.length ? (
          <MarketCompanyTable
            companies={pages.pageItems}
            slug={slug}
            year={year}
            onOpen={(company) => setOpenKey(company.key)}
          />
        ) : filters.view === "watch" && counts.watch === 0 ? (
          <EmptyBlock
            title="You do not watch a company yet"
            action={
              <Button variant="quiet" size="sm" onClick={clear}>
                See all companies
              </Button>
            }
          >
            Turn on Watch beside a company and its news shows on your Home.
          </EmptyBlock>
        ) : companies.length ? (
          <NoMatch total={companies.length} many="companies" onClear={clear} />
        ) : (
          <EmptyBlock
            title="No company read yet"
            action={
              <Button href={`/explore/${slug}`} variant="quiet" size="sm">
                Back to {name}
              </Button>
            }
          >
            The companies in {name} show here as soon as we read them.
          </EmptyBlock>
        )}
      </ListPage>
      {open ? (
        <MarketCompanyPanel company={open} slug={slug} onClose={() => setOpenKey(null)} />
      ) : null}
    </>
  );
}
