"use client";

import { useState } from "react";

import { GreyNote } from "@/components/composed/live-search/GreyNote";
import { ResultCard } from "@/components/composed/live-search/ResultCard";
import {
  all,
  Arriving,
  FULL_CARDS,
  ResultSection,
} from "@/components/composed/live-search/ResultSection";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import type { ExploreCompany, ExploreIndustry, ExploreMarket } from "@/lib/data/explore";
import { hostOf } from "@/lib/data/meet-people-view";
import type { Reloadable } from "@/lib/data/types";
import { companyNews, countryLabel, foundedLabel, peopleLabel } from "@/lib/explore/company-facts";
import { counted } from "@/lib/explore/lists";

import { OpenTitle } from "./OpenTitle";
import type { OnOpen } from "./ResultPanel";

const A_PAGE = 8;

function CompanyRead({ company, onOpen }: { company: ExploreCompany; onOpen: OnOpen }) {
  const open = () => onOpen({ kind: "company", company });
  const news = companyNews(company);
  const founded = foundedLabel(company.foundedYear);
  const facts = [
    company.subIndustry,
    countryLabel(company.country),
    peopleLabel(company.teamSize),
    founded ? `Since ${founded}` : null,
  ];
  return (
    <ResultCard
      lead={<CompanyLogo logoUrl={null} seed={company.name} size="md" />}
      title={<OpenTitle onOpen={open}>{company.name}</OpenTitle>}
      sub={facts.filter(Boolean).join(" · ")}
      badge={
        news.badge
          ? { label: news.badge, tone: news.badge === "Hiring" ? "teal" : "success" }
          : null
      }
      line={company.oneLine}
      reason={news.line}
      note={company.site ? `From ${hostOf(company.site)}` : null}
      action={
        <Button size="sm" variant="quiet" onClick={open}>
          Open company
        </Button>
      }
    />
  );
}

function EveryCompany({
  companies,
  onOpen,
}: {
  companies: readonly ExploreCompany[];
  onOpen: OnOpen;
}) {
  const pages = usePagination(companies, A_PAGE);
  return (
    <>
      <Arriving>
        {pages.pageItems.map((company) => (
          <CompanyRead key={company.key} company={company} onOpen={onOpen} />
        ))}
      </Arriving>
      <Pagination {...pages} onChange={pages.setPage} />
    </>
  );
}

/** The companies of an industry: the first few, and every one of them on a press. */
export function CompaniesRead({
  read,
  onOpen,
}: {
  read: Reloadable<{ industry: ExploreIndustry; market: ExploreMarket } | null>;
  onOpen: OnOpen;
}) {
  const [every, setEvery] = useState(false);
  const data = read.status === "ready" ? read.data : null;
  const companies = data?.market.companies ?? [];
  const total = data?.industry.companiesTotal ?? 0;
  const more = companies.length > FULL_CARDS;
  return (
    <ResultSection
      id="companies"
      title={total ? counted(total, "company", "companies") : "Companies"}
      sub="Each one says on its own site that it works on this."
      onAction={() => setEvery(!every)}
      action={
        more ? (every ? "Show fewer" : all(companies.length, "company", "companies")) : undefined
      }
    >
      {read.status === "error" ? (
        <ErrorBlock what="the companies" message={read.message} onRetry={read.reload} />
      ) : data && !companies.length ? (
        <GreyNote>No company read yet. They show here as soon as we read them.</GreyNote>
      ) : every ? (
        <EveryCompany companies={companies} onOpen={onOpen} />
      ) : (
        <Arriving places={data ? 0 : FULL_CARDS}>
          {companies.slice(0, FULL_CARDS).map((company) => (
            <CompanyRead key={company.key} company={company} onOpen={onOpen} />
          ))}
        </Arriving>
      )}
    </ResultSection>
  );
}
