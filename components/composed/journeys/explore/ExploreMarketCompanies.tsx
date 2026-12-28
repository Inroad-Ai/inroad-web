"use client";

import { useMemo, useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataColumn, type DataRow } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import {
  chargeLabel,
  countedLabel,
  countryLabel,
  foundedLabel,
  fundingLine,
  teamSizeLabel,
} from "@/lib/explore/company-facts";
import type { ExploreCompany, ExploreMarket } from "@/lib/data/explore";
import { useExploreCompanies } from "@/lib/data/explore";

import { useRememberVisit } from "./hooks";
import { IndustryNav, IndustryRoute, Loaded } from "./industry";
import { SaveButton, Trail } from "./Trail";

const ALL = "All";

/** A fact sourcing did not find: a muted dash, so an empty cell never reads as
 * a real zero. */
function Blank() {
  return (
    <span className="text-ink-muted" aria-label="not found">
      &ndash;
    </span>
  );
}

const or = (label: string | null) => label ?? <Blank />;

const COLUMNS: DataColumn[] = [
  { key: "name", label: "Company" },
  { key: "founded", label: "Founded" },
  { key: "team", label: "Team", className: "max-md:hidden" },
  { key: "country", label: "Country", className: "max-lg:hidden" },
  { key: "funding", label: "Latest funding", className: "max-lg:hidden" },
  { key: "charge", label: "How they charge", className: "max-xl:hidden" },
  { key: "roles", label: "Software roles 90d", className: "max-md:hidden text-right" },
];

function cells(c: ExploreCompany): DataRow["cells"] {
  return {
    name: (
      <div className="min-w-0">
        <p className="truncate font-sans-semibold text-ink">{c.name}</p>
        <p className="truncate text-xs text-ink-muted">{c.key}</p>
      </div>
    ),
    founded: or(foundedLabel(c.foundedYear)),
    team: or(teamSizeLabel(c.teamSize)),
    country: or(countryLabel(c.country)),
    funding: or(fundingLine(c.latestFunding)),
    charge: or(chargeLabel(c.charge)),
    roles: <span className="tabular-nums">{c.softwareRoles90d}</span>,
  };
}

/** A row of facts in the detail drawer; the value shows a dash when not found. */
function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex justify-between gap-4 border-t border-line py-2 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className="text-right text-ink">{value ?? <Blank />}</span>
    </div>
  );
}

function CompanyDetail({ company, slug }: { company: ExploreCompany; slug: string }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-sans-semibold text-ink">{company.name}</h2>
        <p className="text-sm text-ink-muted">{company.key}</p>
        <p className="mt-2 text-sm text-ink">{company.oneLine}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <SaveButton
          item={{
            id: `company:${company.key}`,
            kind: "Company",
            label: company.name,
            href: `/explore/${slug}/companies`,
          }}
        />
        {company.site ? (
          <Button
            href={company.site}
            target="_blank"
            rel="noopener noreferrer"
            variant="quiet"
            size="sm"
          >
            Open site
          </Button>
        ) : null}
      </div>

      <section>
        <Fact label="Founded" value={foundedLabel(company.foundedYear)} />
        <Fact label="Team size" value={teamSizeLabel(company.teamSize)} />
        <Fact label="Country" value={countryLabel(company.country)} />
        <Fact label="Latest funding" value={fundingLine(company.latestFunding)} />
        <Fact label="How they charge" value={chargeLabel(company.charge)} />
        <Fact label="Software roles (90 days)" value={String(company.softwareRoles90d)} />
        <Fact label="Funding rounds (12 months)" value={String(company.fundingRounds12m)} />
        <Fact label="Hiring posts (90 days)" value={String(company.hiringPosts90d)} />
      </section>

      <section>
        <h3 className="text-sm font-sans-semibold text-ink">In their words</h3>
        <blockquote className="mt-1 border-l-2 border-line pl-3 text-sm text-ink">
          {company.quote}
        </blockquote>
        {company.quoteUrl ? (
          <a
            href={company.quoteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Source
          </a>
        ) : null}
      </section>

      {company.sources.length > 0 ? (
        <section>
          <h3 className="text-sm font-sans-semibold text-ink">Sources</h3>
          <ul className="mt-1 space-y-1 text-sm">
            {company.sources.map((s) => (
              <li key={`${s.name}:${s.url ?? ""}`}>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink underline underline-offset-4 hover:text-ink"
                  >
                    {s.name}
                  </a>
                ) : (
                  <span className="text-ink">{s.name}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function csvField(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function downloadCsv(name: string, companies: ExploreCompany[]) {
  const header = [
    "Company",
    "Domain",
    "Founded",
    "Team",
    "Country",
    "Latest funding",
    "How they charge",
    "Software roles 90d",
    "Funding rounds 12m",
    "Hiring posts 90d",
  ];
  const lines = companies.map((c) =>
    [
      c.name,
      c.key,
      foundedLabel(c.foundedYear) ?? "",
      teamSizeLabel(c.teamSize) ?? "",
      countryLabel(c.country) ?? "",
      fundingLine(c.latestFunding) ?? "",
      chargeLabel(c.charge) ?? "",
      String(c.softwareRoles90d),
      String(c.fundingRounds12m),
      String(c.hiringPosts90d),
    ]
      .map(csvField)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...lines].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${name}-companies.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function CompaniesView({ market }: { market: ExploreMarket }) {
  const [tab, setTab] = useState(ALL);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<ExploreCompany | null>(null);

  const subAreas = useMemo(() => {
    const names = new Map<string, number>();
    for (const c of market.companies) {
      if (c.subIndustry) names.set(c.subIndustry, (names.get(c.subIndustry) ?? 0) + 1);
    }
    return [...names.entries()].sort((a, b) => b[1] - a[1]);
  }, [market.companies]);

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return market.companies.filter((c) => {
      if (tab !== ALL && c.subIndustry !== tab) return false;
      if (!needle) return true;
      return (
        c.name.toLowerCase().includes(needle) ||
        c.key.toLowerCase().includes(needle) ||
        (c.country?.toLowerCase().includes(needle) ?? false)
      );
    });
  }, [market.companies, tab, query]);

  const rows: DataRow[] = shown.map((c) => ({
    id: c.key,
    cells: cells(c),
    onOpen: () => setOpen(c),
  }));

  return (
    <div>
      <Trail
        crumbs={[{ label: market.name, href: `/explore/${market.slug}` }, { label: "Companies" }]}
      />
      <PageTitle
        title={`Companies in ${market.name}`}
        sub={`${market.companiesTotal.toLocaleString("en-US")} companies we have read. ${countedLabel(market.readOn)}.`}
        actions={
          <Button
            variant="quiet"
            size="sm"
            onClick={() => downloadCsv(market.slug, shown)}
            disabled={shown.length === 0}
          >
            Download CSV
          </Button>
        }
      />
      <IndustryNav slug={market.slug} current="companies" />

      {subAreas.length > 0 ? (
        <Tabs
          variant="underline"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: ALL, label: ALL, count: market.companies.length },
            ...subAreas.map(([name, count]) => ({ id: name, label: name, count })),
          ]}
        />
      ) : null}

      <div className="my-4 max-w-sm">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, domain or country"
          aria-label="Search companies"
        />
      </div>

      <DataTable
        columns={COLUMNS}
        rows={rows}
        empty={
          <EmptyBlock title="No companies match">
            Clear the search or pick another part of the market.
          </EmptyBlock>
        }
      />

      <Drawer
        open={open !== null}
        onClose={() => setOpen(null)}
        label="Company details"
        side="right"
      >
        {open ? <CompanyDetail company={open} slug={market.slug} /> : null}
      </Drawer>
    </div>
  );
}

function CompaniesBody({ slug }: { slug: string }) {
  const state = useExploreCompanies(slug);
  const market = state.status === "ready" ? state.data : null;
  useRememberVisit(
    market ? { href: `/explore/${slug}/companies`, label: `${market.name}: companies` } : null,
  );
  return (
    <Loaded state={state} what="the companies in this industry">
      {(m) =>
        m.companies.length === 0 ? (
          <div>
            <Trail
              crumbs={[{ label: m.name, href: `/explore/${m.slug}` }, { label: "Companies" }]}
            />
            <PageTitle title={`Companies in ${m.name}`} />
            <IndustryNav slug={m.slug} current="companies" />
            <EmptyBlock
              title={`Companies in ${m.name} are not read yet`}
              action={
                <Button href={`/explore/${m.slug}`} variant="quiet" size="sm">
                  Back to {m.name}
                </Button>
              }
            >
              As soon as we read this market, the companies show here with what each one does, how
              big it is and how it charges.
            </EmptyBlock>
          </div>
        ) : (
          <CompaniesView market={m} />
        )
      }
    </Loaded>
  );
}

export function ExploreMarketCompanies({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} what="the companies in this industry">
        {(slug) => <CompaniesBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
