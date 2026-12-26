"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { FilterChip } from "@/components/composed/journeys/company/parts";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { safeHref } from "@/lib/safe-href";
import { ago } from "@/lib/workspace/dates";
import {
  MOVING_FILTERS,
  movingFilterOf,
  useExploreIndustry,
  useExploreMoves,
  useExplorePeople,
  type ExploreIndustry,
  type ExploreMove,
  type MovingFilter,
} from "@/lib/data/explore";

import { useFollows, useRememberVisit } from "./hooks";
import { Skeleton } from "@/components/ui/Skeleton";

import { IndustryNav, IndustryRoute, Loaded } from "./industry";
import { Trail } from "./Trail";

const KIND_TONE: Partial<Record<string, BadgeTone>> = {
  Funding: "amber",
  Hiring: "teal",
};

const dayOf = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

/** Provider names stored on events, said the way a reader would. */
const sourceLabel = (name: string) =>
  ({ first_party: "Company site", gdelt: "News", "funding index": "Funding report" })[name] ?? name;

function MovingBody({ slug }: { slug: string }) {
  const kind = useSearchParams()?.get("kind");
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(
    industry
      ? { href: `/explore/${slug}/moving`, label: `${industry.name}: what is moving` }
      : null,
  );
  return (
    <Loaded state={state}>
      {(i) => (
        <MovingView key={kind ?? ""} slug={slug} industry={i} initial={movingFilterOf(kind)} />
      )}
    </Loaded>
  );
}

function MovingView({
  slug,
  industry,
  initial,
}: {
  slug: string;
  industry: ExploreIndustry;
  initial: MovingFilter;
}) {
  const [filter, setFilter] = useState<MovingFilter>(initial);
  const state = useExploreMoves(slug);
  const { follows } = useFollows();
  const peopleState = useExplorePeople(slug);
  // A person you follow moves when their company does (or, for an
  // investor, a company it backs).
  const followedHere = (
    peopleState.status === "ready" ? (peopleState.data?.people ?? []) : []
  ).filter((p) => follows.includes(p.id));
  const followedDomains = new Set(followedHere.flatMap((p) => p.domains ?? []));

  const read: ExploreMove[] = state.status === "ready" ? (state.data ?? []) : [];
  const all = [...read].sort((a, b) => a.daysAgo - b.daysAgo);
  const shown = all.filter((m) =>
    filter === "All"
      ? true
      : filter === "People you follow"
        ? (m.personId !== undefined && follows.includes(m.personId)) ||
          (m.domain !== undefined && followedDomains.has(m.domain))
        : m.kind === filter,
  );

  return (
    <div>
      <Trail
        crumbs={[{ label: industry.name, href: `/explore/${slug}` }, { label: "What is moving" }]}
      />
      <PageTitle
        title="What is moving"
        sub="Funding, hiring, launches and people in this industry, over the last 30 days."
      />
      <IndustryNav slug={slug} current="moving" />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by kind">
          {MOVING_FILTERS.map((f) => (
            <FilterChip key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f}
            </FilterChip>
          ))}
        </div>
        <span className="text-sm text-ink-muted">{industry.name}, last 30 days</span>
      </div>

      <div>
        {state.status === "loading" ? (
          <Skeleton className="h-64 rounded-md" />
        ) : state.status === "error" ? (
          <ErrorBlock
            what="what is moving in this industry"
            message={state.message}
            onRetry={state.reload}
          />
        ) : shown.length ? (
          <ul className="divide-y divide-line border-b border-line">
            {shown.map((m) => {
              const companyLink = safeHref(m.companyHref);
              const sourceLink = safeHref(m.sourceUrl);
              return (
                <li key={m.id} className="flex items-start gap-4 py-4">
                  <span className="w-16 shrink-0 text-xs text-ink-muted" title={ago(m.daysAgo)}>
                    {dayOf(m.daysAgo)}
                  </span>
                  <div className="min-w-0 flex-1">
                    {companyLink ? (
                      <a
                        href={companyLink}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="font-sans-semibold text-ink hover:underline hover:underline-offset-4"
                      >
                        {m.text}
                      </a>
                    ) : (
                      <p className="font-sans-semibold text-ink">{m.text}</p>
                    )}
                    {m.note ? <p className="mt-0.5 text-sm text-ink-muted">{m.note}</p> : null}
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <Provenance kind={m.source} />
                      {sourceLink ? (
                        <a
                          href={sourceLink}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="underline underline-offset-2"
                        >
                          {sourceLabel(m.sourceName)}
                        </a>
                      ) : (
                        <span>{sourceLabel(m.sourceName)}</span>
                      )}
                    </p>
                  </div>
                  <Badge tone={KIND_TONE[m.kind] ?? "neutral"}>{m.kind}</Badge>
                </li>
              );
            })}
          </ul>
        ) : filter === "People you follow" ? (
          <EmptyBlock
            title={
              followedHere.length
                ? `You follow ${followedHere.map((p) => p.name).join(", ")}`
                : "No news from people you follow"
            }
            action={
              <Button href={`/explore/${slug}/people`} variant="quiet" size="sm">
                Find people to follow
              </Button>
            }
          >
            {followedHere.length
              ? "Their companies have no news in the last 30 days. It shows here when they do."
              : "Follow a researcher, founder or investor and their company's news shows here."}
          </EmptyBlock>
        ) : (
          <EmptyBlock
            title={all.length ? `No ${filter.toLowerCase()} news` : "No movement read yet"}
            action={
              <Button href={`/explore/${slug}`} variant="quiet" size="sm">
                Back to {industry.name}
              </Button>
            }
          >
            {all.length
              ? "Try another filter."
              : "Nothing with a source we could check in the last 30 days."}
          </EmptyBlock>
        )}
      </div>
      <p className="mt-4 text-xs text-ink-muted">
        A portfolio listing is a funding signal, not a confirmed round amount. Who backs a company
        never changes how companies are ranked.
      </p>
    </div>
  );
}

export function ExploreMoving({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} what="what is moving in this industry">
        {(slug) => (
          <Suspense fallback={<Skeleton className="h-64 rounded-md" />}>
            <MovingBody slug={slug} />
          </Suspense>
        )}
      </IndustryRoute>
    </Screen>
  );
}
