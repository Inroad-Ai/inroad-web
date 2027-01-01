"use client";

import { Arriving } from "@/components/composed/journeys/founder/launch/BuildSection";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ItemCard } from "@/components/ui/ItemCard";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import type {
  ExploreCompany,
  ExploreIndustry,
  ExploreMarket,
  ExplorePart,
} from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { countryLabel, foundedLabel, fundingLine, peopleLabel } from "@/lib/explore/company-facts";
import { counted } from "@/lib/explore/lists";

import { OpenTitle } from "./OpenTitle";
import type { OnOpen } from "./ResultPanel";
import { Nothing, PartBody, ResultSection } from "./ResultSection";

const COMPANIES = 6;
const PARTS = 6;

type Overview = Reloadable<{ industry: ExploreIndustry; market: ExploreMarket } | null>;

function CompanyCard({ company, onOpen }: { company: ExploreCompany; onOpen: OnOpen }) {
  const facts = [
    company.subIndustry,
    countryLabel(company.country),
    peopleLabel(company.teamSize),
    company.foundedYear ? `Since ${foundedLabel(company.foundedYear)}` : null,
  ].filter(Boolean);
  const money = fundingLine(company.latestFunding);
  return (
    <ItemCard
      lead={<CompanyLogo logoUrl={null} seed={company.name} size="md" />}
      title={
        <OpenTitle onOpen={() => onOpen({ kind: "company", company })}>{company.name}</OpenTitle>
      }
      sub={facts.join(" · ")}
    >
      <p className="mt-3 line-clamp-3 text-ink">{company.oneLine}</p>
      {money ? <p className="mt-2 text-xs text-ink-muted">Last money: {money}</p> : null}
    </ItemCard>
  );
}

function CompanyCards({
  companies,
  onOpen,
}: {
  companies: readonly ExploreCompany[];
  onOpen: OnOpen;
}) {
  const pages = usePagination(companies, COMPANIES);
  return (
    <>
      <Arriving>
        {pages.pageItems.map((company) => (
          <CompanyCard key={company.key} company={company} onOpen={onOpen} />
        ))}
      </Arriving>
      <Pagination {...pages} onChange={pages.setPage} />
    </>
  );
}

export function CompaniesPart({ read, onOpen }: { read: Overview; onOpen: OnOpen }) {
  const total = read.status === "ready" ? (read.data?.industry.companiesTotal ?? 0) : 0;
  return (
    <ResultSection
      id="companies"
      title={total ? counted(total, "company", "companies") : "Companies"}
      sub="Each one says on its own site that it works on this."
    >
      <PartBody read={read} what="the companies">
        {(data) =>
          data?.market.companies.length ? (
            <CompanyCards companies={data.market.companies} onOpen={onOpen} />
          ) : (
            <Nothing>No company read yet. They show here as soon as we read them.</Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}

function PartCard({
  part,
  companies,
  onOpen,
}: {
  part: ExplorePart;
  companies: ExploreCompany[];
  onOpen: OnOpen;
}) {
  const facts = [
    part.rounds12m ? `${counted(part.rounds12m, "funding round", "funding rounds")} in a year` : "",
    part.hiring90d ? `${counted(part.hiring90d, "hiring post", "hiring posts")} in 90 days` : "",
  ].filter(Boolean);
  return (
    <ItemCard
      title={
        <OpenTitle onOpen={() => onOpen({ kind: "part", part, companies })}>{part.name}</OpenTitle>
      }
      sub={counted(part.companies, "company", "companies")}
    >
      {facts.length ? <p className="mt-2 text-ink">{facts.join(", ")}</p> : null}
    </ItemCard>
  );
}

export function PartsPart({ read, onOpen }: { read: Overview; onOpen: OnOpen }) {
  const count = read.status === "ready" ? (read.data?.market.parts.length ?? 0) : 0;
  return (
    <ResultSection
      id="parts"
      title={count ? `${counted(count, "part", "parts")} of this industry` : "Parts"}
    >
      <PartBody read={read} what="the parts">
        {(data) =>
          data?.market.parts.length ? (
            <Arriving>
              {[...data.market.parts]
                .sort((a, b) => b.companies - a.companies)
                .slice(0, PARTS)
                .map((part) => (
                  <PartCard
                    key={part.slug}
                    part={part}
                    companies={data.market.companies.filter((c) => c.subIndustry === part.name)}
                    onOpen={onOpen}
                  />
                ))}
            </Arriving>
          ) : (
            <Nothing>The parts show here once enough companies are read.</Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}
