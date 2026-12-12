"use client";

import Link from "next/link";
import { useState } from "react";

import { FilterChip, Fit, HiringTag } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { usePagination } from "@/hooks/usePagination";
import { useSelection } from "@/hooks/useSelection";
import { BulkBar } from "@/components/composed/workspace/BulkBar";
import { useCompanies } from "@/lib/data/companies";
import { useMatch } from "@/lib/data/match";
import { useGoals } from "@/lib/workspace/goals";
import { STAGES, rolesFor, sortCompanies, type SortKey } from "@/lib/workspace/jobseeker-state";

import { useNewRoles, useSaved, useStages } from "./useJobseeker";

const PAGE_SIZE = 10;

type Scope = "all" | "saved" | (typeof STAGES)[number];

/** The companies list for job seekers and explorers. */
export function CompaniesList({ context }: { context?: "job" | "explore" }) {
  const { journey } = useGoals();
  const scopeContext = context ?? (journey === "job_seeker" ? "job" : "explore");
  const newRoles = useNewRoles();
  const { saved, isSaved, toggle, setMany } = useSaved();
  const { stages } = useStages();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("fit");
  const [scope, setScope] = useState<Scope>("all");

  const result = useCompanies();
  const match = useMatch();
  const pool = (result.status === "ready" ? result.data : []).filter(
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
  const paging = usePagination(rows, PAGE_SIZE);
  const selection = useSelection(paging.pageItems.map((c) => c.id));
  const scopes: Scope[] = ["all", "saved", ...(scopeContext === "job" ? STAGES : [])];

  if (result.status === "loading") {
    return (
      <Screen what="companies">
        <PageTitle title="Companies" />
        <div className="grid gap-3" role="status" aria-label="Loading companies">
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
        </div>
      </Screen>
    );
  }

  if (result.status === "error") {
    return (
      <Screen what="companies">
        <PageTitle title="Companies" />
        <Notice tone="neutral" boxed>
          {result.message}
        </Notice>
      </Screen>
    );
  }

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

      {match.status === "ready" && match.data.state === "running" ? (
        <Notice tone="neutral" boxed className="mt-4">
          We are still looking for companies that fit your goal. New ones appear here as they are
          researched.
        </Notice>
      ) : null}
      {match.status === "ready" && match.data.state === "failed" ? (
        <Notice boxed className="mt-4">
          {match.data.error ?? "The last search did not finish."}
        </Notice>
      ) : null}
      {match.status === "ready" && pool.length === 0 && match.data.suggestions.length ? (
        <Notice tone="neutral" boxed className="mt-4">
          Nothing fit this time. To widen it: {match.data.suggestions.join(" ")}
        </Notice>
      ) : null}

      <div className="mt-4" />
      <BulkBar count={selection.selected.length} onClear={selection.clear}>
        <Button
          size="xs"
          variant="quiet"
          onClick={() => {
            setMany(selection.selected, true);
            selection.clear();
          }}
        >
          Save
        </Button>
        <Button
          size="xs"
          variant="quiet"
          onClick={() => {
            setMany(selection.selected, false);
            selection.clear();
          }}
        >
          Remove from saved
        </Button>
      </BulkBar>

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
        <>
          <div className="flex items-center gap-3 rounded-t-md border border-b-0 border-line bg-surface-raised px-4 py-2 text-xs text-ink-muted">
            <Checkbox
              aria-label="Select all companies on this page"
              checked={selection.allSelected}
              onChange={selection.toggleAll}
            />
            Select all on this page
          </div>
          <ul className="divide-y divide-line rounded-b-md border border-line">
            {paging.pageItems.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <Checkbox
                  aria-label={`Select ${c.name}`}
                  checked={selection.isSelected(c.id)}
                  onChange={() => selection.toggle(c.id)}
                />
                <CompanyLogo logoUrl={null} seed={c.name} size="sm" />
                <div className="min-w-[12rem] flex-1">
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
          <Pagination {...paging} onChange={paging.setPage} />
        </>
      )}
    </Screen>
  );
}
