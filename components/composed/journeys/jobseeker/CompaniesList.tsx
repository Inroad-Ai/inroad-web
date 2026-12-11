"use client";

import Link from "next/link";
import { useState } from "react";

import { FilterChip, Fit, HiringTag } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ALL_COMPANIES } from "@/lib/workspace/fixtures";
import { useGoals } from "@/lib/workspace/goals";
import { STAGES, rolesFor, sortCompanies, type SortKey } from "@/lib/workspace/jobseeker-state";

import { useNewRoles, useSaved, useStages } from "./useJobseeker";

type Scope = "all" | "saved" | (typeof STAGES)[number];

/** The companies list for job seekers and explorers. */
export function CompaniesList({ context }: { context?: "job" | "explore" }) {
  const { journey } = useGoals();
  const scopeContext = context ?? (journey === "job_seeker" ? "job" : "explore");
  const newRoles = useNewRoles();
  const { saved, isSaved, toggle } = useSaved();
  const { stages } = useStages();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("fit");
  const [scope, setScope] = useState<Scope>("all");

  const pool = ALL_COMPANIES.filter(
    (c) =>
      c.context === scopeContext ||
      (scopeContext === "explore" && saved.includes(c.id) && c.context !== "job"),
  );
  const q = query.trim().toLowerCase();
  const rows = sortCompanies(
    pool.filter((c) => {
      if (scope === "saved" && !isSaved(c.id)) return false;
      if (scope !== "all" && scope !== "saved" && stages[c.id]?.stage !== scope) return false;
      return (
        !q || `${c.name} ${c.oneLiner} ${c.city} ${c.tags.join(" ")}`.toLowerCase().includes(q)
      );
    }),
    sort,
  );
  const scopes: Scope[] = ["all", "saved", ...(scopeContext === "job" ? STAGES : [])];

  return (
    <Screen what="companies">
      <PageTitle
        title="Companies"
        sub={`${pool.length} researched. ${saved.length} saved.`}
        actions={
          <Button href="/research" variant="quiet" size="sm">
            Find more
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="search"
          aria-label="Search companies"
          placeholder="Search by name, place or tag"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-xs"
        />
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          <option value="fit">Sort by fit</option>
          <option value="name">Sort by name</option>
          <option value="fresh">Sort by newest research</option>
        </Select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {scopes.map((s) => (
          <FilterChip key={s} active={scope === s} onClick={() => setScope(s)}>
            {s === "all" ? "All" : s === "saved" ? "Saved" : s}
          </FilterChip>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="mt-5">
          <EmptyBlock
            title={pool.length === 0 ? "No companies yet" : "No companies match"}
            action={
              pool.length === 0 ? (
                <Button href={scopeContext === "job" ? "/research" : "/explore"} size="sm">
                  {scopeContext === "job" ? "Open Discover" : "Open Explore"}
                </Button>
              ) : (
                <Button
                  variant="quiet"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setScope("all");
                  }}
                >
                  Clear search and filters
                </Button>
              )
            }
          >
            {pool.length === 0
              ? "Companies you research or save appear here."
              : "Try a different word, or show all companies."}
          </EmptyBlock>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-md border border-line">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <CompanyLogo logoUrl={null} seed={c.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/companies/${c.id}`}
                    className="font-sans-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {c.name}
                  </Link>
                  <HiringTag company={c} roles={rolesFor(c, newRoles)} />
                  {stages[c.id] ? <Badge tone="neutral">{stages[c.id].stage}</Badge> : null}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {c.oneLiner} {c.size ? `${c.size}, ` : ""}
                  {c.city}.
                </p>
              </div>
              <Fit value={c.score} />
              <Button
                variant={isSaved(c.id) ? "quiet" : "ghost"}
                size="xs"
                onClick={() => toggle(c.id)}
              >
                {isSaved(c.id) ? "Saved" : "Save"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}
