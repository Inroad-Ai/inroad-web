"use client";

import Link from "next/link";
import { useState } from "react";

import { Block, FilterChip, Fit, HiringTag } from "@/components/composed/journeys/company/parts";
import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Input } from "@/components/ui/Input";
import { Menu } from "@/components/ui/Menu";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Tabs } from "@/components/ui/Tabs";
import { useCompanies } from "@/lib/data/companies";
import { usePeople } from "@/lib/data/people";
import { JS_KEYS, rolesFor, sortCompanies } from "@/lib/workspace/jobseeker-state";
import { useUserState } from "@/lib/workspace/store";
import type { Company } from "@/lib/workspace/types";

import { OpportunitiesList } from "./OpportunitiesPage";
import { useNewRoles, useSaved, useSkipped } from "./useJobseeker";

type Ratings = Record<string, { rating: "good" | "not"; reason?: string }>;
const NO_RATINGS: Ratings = {};

const EXTRA_FILTERS: Record<string, { label: string; test: (c: Company) => boolean }> = {
  berlin: { label: "Berlin", test: (c) => c.city === "Berlin" },
  small: { label: "Under 50 people", test: (c) => parseInt(c.size ?? "999", 10) < 50 },
  go: { label: "Uses Go", test: (c) => (c.matched ?? []).includes("Go") },
};

const SKIP_REASONS = [
  "Not the kind of company I want",
  "Wrong place",
  "Wrong stage or size",
  "Role is too junior or too senior",
  "I already know about them",
];

const isRemoteEu = (c: Company) => c.tags.some((t) => t.startsWith("Remote"));
const isSeedToB = (c: Company) => ["Seed", "Series A", "Series B"].includes(c.stage ?? "");

function CompaniesTab() {
  const newRoles = useNewRoles();
  const { isSaved, toggle } = useSaved();
  const { skipped, skip, restore } = useSkipped();
  const [ratings, setRatings] = useUserState<Ratings>(JS_KEYS.ratings, NO_RATINGS);

  const [fits, setFits] = useState(true);
  const [verified, setVerified] = useState(false);
  const [remote, setRemote] = useState(false);
  const [stage, setStage] = useState(false);
  const [extras, setExtras] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [reason, setReason] = useState(SKIP_REASONS[0]);
  const [undo, setUndo] = useState<string | null>(null);

  const companies = useCompanies();
  const people = usePeople();
  const all = (companies.status === "ready" ? companies.data : []).filter(
    (c) => c.context === "job",
  );
  const personById = (id: string) =>
    people.status === "ready" ? people.data.find((p) => p.id === id) : undefined;
  const visible = sortCompanies(
    all.filter(
      (c) =>
        !skipped.includes(c.id) &&
        (!fits || (c.score ?? 0) >= 60) &&
        (!verified || c.hiring.level === "verified") &&
        (!remote || isRemoteEu(c)) &&
        (!stage || isSeedToB(c)) &&
        extras.every((k) => EXTRA_FILTERS[k].test(c)) &&
        (!query.trim() ||
          `${c.name} ${c.oneLiner} ${c.city}`.toLowerCase().includes(query.trim().toLowerCase())),
    ),
    "fit",
  );
  // A phone shows the list until something is picked. A desktop always shows a detail,
  // so the first company is open without a click.
  const paging = usePagination(visible, 8);
  const picked = all.find((c) => c.id === selectedId) ?? null;
  const selected = picked ?? visible[0] ?? null;
  const askingCompany = all.find((c) => c.id === asking) ?? null;

  function clear() {
    setFits(false);
    setVerified(false);
    setRemote(false);
    setStage(false);
    setExtras([]);
  }

  function confirmSkip() {
    if (!asking) return;
    skip(asking);
    setRatings({ ...ratings, [asking]: { rating: "not", reason } });
    setUndo(asking);
    if (selectedId === asking) setSelectedId(null);
    setAsking(null);
  }

  const list = (
    <div>
      <div className="mb-3">
        <Input
          type="search"
          aria-label="Search companies"
          placeholder="Search by name or place"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip active={fits} onClick={() => setFits(!fits)}>
          Fits my goal
        </FilterChip>
        <FilterChip active={verified} onClick={() => setVerified(!verified)}>
          Verified openings
        </FilterChip>
        <FilterChip active={remote} onClick={() => setRemote(!remote)}>
          Remote EU
        </FilterChip>
        <FilterChip active={stage} onClick={() => setStage(!stage)}>
          Seed to Series B
        </FilterChip>
        {extras.map((k) => (
          <FilterChip key={k} active onClick={() => setExtras(extras.filter((x) => x !== k))}>
            {EXTRA_FILTERS[k].label}, remove
          </FilterChip>
        ))}
        {Object.keys(EXTRA_FILTERS).some((k) => !extras.includes(k)) ? (
          <Menu
            label="Add filter"
            trigger="Add filter"
            align="left"
            items={Object.entries(EXTRA_FILTERS)
              .filter(([k]) => !extras.includes(k))
              .map(([k, f]) => ({
                key: k,
                label: f.label,
                onSelect: () => setExtras([...extras, k]),
              }))}
          />
        ) : null}
      </div>

      <p className="mt-3 text-sm text-ink-muted">
        {visible.length} {visible.length === 1 ? "company" : "companies"}, sorted by fit
      </p>

      {undo ? (
        <p
          role="status"
          className="mt-2 flex items-center gap-3 rounded-nest bg-surface-raised px-3 py-2 text-sm text-ink"
        >
          Removed {all.find((c) => c.id === undo)?.name}. We will show fewer like it.
          <button
            type="button"
            className="underline underline-offset-4"
            onClick={() => {
              restore(undo);
              const rest = { ...ratings };
              delete rest[undo];
              setRatings(rest);
              setUndo(null);
            }}
          >
            Undo
          </button>
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyBlock
            title="No companies match these filters"
            action={
              <Button variant="quiet" size="sm" onClick={clear}>
                Clear filters
              </Button>
            }
          >
            {skipped.length > 0
              ? `${skipped.length} marked Not for me are hidden. Clear filters, or restore them below.`
              : "Clear filters to see every researched company."}
          </EmptyBlock>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {paging.pageItems.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  aria-current={selected?.id === c.id}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-surface-raised ${
                    selected?.id === c.id ? "bg-surface-raised" : ""
                  }`}
                >
                  <CompanyLogo logoUrl={null} seed={c.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-sans-semibold text-ink">{c.name}</span>
                      <HiringTag company={c} roles={rolesFor(c, newRoles)} />
                      {isSaved(c.id) ? <Badge tone="neutral">Saved</Badge> : null}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      {c.oneLiner} {c.size}, {c.city}.
                    </span>
                    <span className="mt-1 block text-xs text-ink">{c.reasons[0]?.text}</span>
                  </span>
                  <Fit value={c.score} />
                </button>
              </li>
            ))}
          </ul>
          <Pagination {...paging} onChange={paging.setPage} />
        </>
      )}

      {skipped.length > 0 ? (
        <p className="mt-3 text-xs text-ink-muted">
          Marked Not for me: {skipped.map((id) => all.find((c) => c.id === id)?.name).join(", ")}.{" "}
          <button
            type="button"
            className="underline underline-offset-4"
            onClick={() => skipped.forEach((id) => restore(id))}
          >
            Restore all
          </button>
        </p>
      ) : null}
    </div>
  );

  const detail = selected ? (
    <div className="rounded-md border border-line p-5">
      <button
        type="button"
        className="mb-3 text-sm text-ink-muted underline underline-offset-4 lg:hidden"
        onClick={() => setSelectedId(null)}
      >
        Back to list
      </button>
      <div className="flex items-start gap-3">
        <CompanyLogo logoUrl={null} seed={selected.name} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-2xl text-ink">{selected.name}</h2>
          <p className="text-xs text-ink-muted">{selected.domain}</p>
        </div>
        <Button
          variant={isSaved(selected.id) ? "quiet" : "primary"}
          size="xs"
          onClick={() => toggle(selected.id)}
        >
          {isSaved(selected.id) ? "Saved" : "Save"}
        </Button>
      </div>
      <p className="mt-3 text-sm text-ink">{selected.oneLiner}</p>
      <div className="mt-2">
        <HiringTag company={selected} roles={rolesFor(selected, newRoles)} />
      </div>

      <Block title="Why this score" className="mt-5">
        <p className="text-sm text-ink-muted">
          Fit <Fit value={selected.score} /> out of 100, from five parts.
        </p>
        <ul className="mt-2 space-y-3">
          {(selected.scoreParts ?? []).map((p) => (
            <li key={p.label}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-sans-semibold text-ink">{p.label}</span>
                <Fit value={p.value} />
              </div>
              <ProgressBar
                value={(p.value ?? 0) / 100}
                tone={p.value === null ? "faint" : "ink"}
                className="mt-1"
              />
              <p className="mt-1 text-xs text-ink-muted">{p.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
          {(selected.matched ?? []).map((m) => (
            <Badge key={m} tone="success">
              {m}
            </Badge>
          ))}
          {selected.missing?.length ? <span>Missing: {selected.missing.join(", ")}</span> : null}
        </p>
      </Block>

      <Block title="People to meet" className="mt-5">
        {selected.peopleIds.length ? (
          <ul className="space-y-2 text-sm">
            {selected.peopleIds.map((id) => {
              const p = personById(id);
              if (!p) return null;
              return (
                <li key={id} className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/contacts/${p.id}`}
                    className="font-sans-semibold text-ink underline underline-offset-4"
                  >
                    {p.name}
                  </Link>
                  <span className="text-ink-muted">{p.headline}</span>
                  {p.warmPaths[0] ? (
                    <Badge tone="teal">Warm path via {p.warmPaths[0].viaName}</Badge>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">
            No people found yet. Open the company to see where we looked.
          </p>
        )}
      </Block>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button href={`/companies/${selected.id}`} size="sm">
          Open company
        </Button>
        <Button
          variant={ratings[selected.id]?.rating === "good" ? "primary" : "quiet"}
          size="sm"
          onClick={() => setRatings({ ...ratings, [selected.id]: { rating: "good" } })}
        >
          Good fit
        </Button>
        <Button variant="quiet" size="sm" onClick={() => setAsking(selected.id)}>
          Not for me
        </Button>
      </div>
      {ratings[selected.id]?.rating === "good" ? (
        <p role="status" className="mt-2 text-xs text-ink-muted">
          Noted. Your ratings will count toward the next fit scores.
        </p>
      ) : null}
    </div>
  ) : (
    <EmptyBlock title="Pick a company">
      The detail, the score and the people to meet show here.
    </EmptyBlock>
  );

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className={picked ? "hidden lg:block" : ""}>{list}</div>
        <div className={picked ? "" : "hidden lg:block"}>{detail}</div>
      </div>
      <Modal
        open={askingCompany !== null}
        onClose={() => setAsking(null)}
        title="Why is it not for you?"
      >
        <p className="text-sm text-ink-muted">
          Your answer changes the next fit scores. {askingCompany?.name} is removed from this list.
        </p>
        <fieldset className="mt-3 space-y-2">
          <legend className="sr-only">Reason</legend>
          {SKIP_REASONS.map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm text-ink">
              <input
                type="radio"
                name="skip-reason"
                checked={reason === r}
                onChange={() => setReason(r)}
              />
              {r}
            </label>
          ))}
        </fieldset>
        <div className="mt-5 flex gap-2">
          <Button size="sm" onClick={confirmSkip}>
            Remove it
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setAsking(null)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </>
  );
}

export function JobSeekerDiscover() {
  const [tab, setTab] = useState<"companies" | "opportunities">("companies");
  return (
    <Screen what="Discover">
      <PageTitle
        title="Discover"
        sub="Companies researched for your goal, scored from what you told us."
      />
      <div className="mb-5">
        <Tabs
          variant="underline"
          activeId={tab}
          onChange={(id) => setTab(id as typeof tab)}
          items={[
            { id: "companies", label: "Companies" },
            { id: "opportunities", label: "Opportunities" },
          ]}
        />
      </div>
      {tab === "companies" ? <CompaniesTab /> : <OpportunitiesList />}
    </Screen>
  );
}
