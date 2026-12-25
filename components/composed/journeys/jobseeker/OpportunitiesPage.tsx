"use client";

import Link from "next/link";
import { useState } from "react";

import { FilterChip, Fit } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Notice } from "@/components/ui/Notice";
import { Provenance } from "@/components/ui/Provenance";
import { useCompanies } from "@/lib/data/companies";
import { useMatch } from "@/lib/data/match";
import { ago } from "@/lib/workspace/dates";
import { isStale, rolesFor } from "@/lib/workspace/jobseeker-state";
import type { Company, Role } from "@/lib/workspace/types";

import { useNewRoles, useSkipped } from "./useJobseeker";

type Filter = "all" | "verified" | "funded" | "posts";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "verified", label: "Verified openings" },
  { id: "funded", label: "Funded and fits you" },
  { id: "posts", label: "Hiring posts" },
];

interface Row {
  company: Company;
  role: Role;
}

const fundedAndFits = (c: Company) =>
  (c.score ?? 0) >= 70 && c.signals.some((s) => s.kind === "Funding" && s.daysAgo <= 90);

/** The opportunities list, used as a Discover tab and on /opportunities. */
export function OpportunitiesList() {
  const newRoles = useNewRoles();
  const { skipped } = useSkipped();
  const [filter, setFilter] = useState<Filter>("all");

  const companies = useCompanies();
  const match = useMatch();
  const pool = companies.status === "ready" ? companies.data : [];

  const rows: Row[] = pool
    .filter((c) => c.context === "job" && !skipped.includes(c.id))
    .flatMap((company) => rolesFor(company, newRoles).map((role) => ({ company, role })))
    .filter(({ role }) => !isStale(role))
    .filter(({ company, role }) => {
      if (filter === "verified") return role.evidenceKind !== "post";
      if (filter === "posts") return role.evidenceKind === "post";
      if (filter === "funded") return fundedAndFits(company);
      return true;
    })
    .sort((a, b) => (b.role.fit ?? -1) - (a.role.fit ?? -1));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <FilterChip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </FilterChip>
        ))}
        <span className="ml-auto text-xs text-ink-muted">Up to 3 new a day</span>
      </div>

      <ul className="mt-4 divide-y divide-line rounded-md border border-line">
        {rows.map(({ company, role }) => (
          <li
            key={`${company.id}-${role.id}`}
            className="flex flex-wrap items-center gap-3 px-4 py-3"
          >
            <CompanyLogo logoUrl={null} seed={company.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
                <span className="font-sans-semibold">{role.title}</span>
                <Badge tone={role.evidenceKind === "post" ? "teal" : "success"} dot>
                  {role.evidenceKind === "post" ? "Posted that they are hiring" : "Hiring"}
                </Badge>
                {role.postedDaysAgo === 0 ? <Badge tone="amber">New</Badge> : null}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {company.name}, {role.where}. {company.oneLiner}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-2xs text-ink-faint">
                <Provenance kind={role.evidenceKind === "post" ? "public" : "verified"} />
                {role.evidence}. Posted {ago(role.postedDaysAgo)}.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Fit value={role.fit} />
              <Button href={`/companies/${company.id}`} variant="quiet" size="xs">
                Open
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {companies.status === "error" ? (
        <div className="mt-4">
          <ErrorBlock what="openings" message={companies.message} onRetry={companies.reload} />
        </div>
      ) : null}
      {rows.length === 0 && companies.status === "ready" ? (
        <div className="mt-4">
          <EmptyBlock
            title="No openings match this filter"
            action={
              <Button variant="quiet" size="sm" onClick={() => setFilter("all")}>
                Show all openings
              </Button>
            }
          >
            Try All, or open Discover to see companies without a posted role.
          </EmptyBlock>
        </div>
      ) : null}

      <section className="mt-8">
        <h2 className="font-display text-lg text-ink">Why others were left out</h2>
        <ul className="mt-2 space-y-2 text-sm text-ink-muted">
          {(match.status === "ready" ? match.data.leftOut : []).map((o) => (
            <li key={`${o.name}-${o.why}`}>
              <span className="font-sans-semibold text-ink">
                {o.name ?? `${o.count} ${o.count === 1 ? "opening" : "openings"}`}.
              </span>{" "}
              {o.why}{" "}
              <Link href="/research" className="text-ink underline underline-offset-4">
                See in Discover
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function OpportunitiesPage() {
  return (
    <Screen>
      <PageTitle
        title="Opportunities"
        sub="Openings and hiring posts that fit your goal, each with its source."
      />
      <OpportunitiesList />
    </Screen>
  );
}
