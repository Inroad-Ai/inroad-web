"use client";

import Link from "next/link";
import { useState } from "react";

import { EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Provenance } from "@/components/ui/Provenance";
import { Tabs } from "@/components/ui/Tabs";
import { ago } from "@/lib/workspace/dates";
import {
  useExploreIndustry,
  useExploreMoves,
  type ExploreIndustry,
  type ExploreMove,
} from "@/lib/data/explore";
import { dataSource } from "@/lib/data/flags";
import { LIVE_MOVES_KEY, NO_MOVES } from "@/lib/workspace/explore-state";
import { useSharedState } from "@/lib/workspace/store";

import { useFollows, useRememberVisit } from "./hooks";
import { IndustryNav, Loaded, useIndustrySlug } from "./industry";
import { Trail } from "./Trail";

const FILTERS = ["All", "Funding", "Hiring", "Launches", "People you follow"] as const;
type Filter = (typeof FILTERS)[number];

function MovingBody({ slug }: { slug: string }) {
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(
    industry
      ? { href: `/explore/${slug}/moving`, label: `${industry.name}: what is moving` }
      : null,
  );
  return <Loaded state={state}>{(i) => <MovingView slug={slug} industry={i} />}</Loaded>;
}

function MovingView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const [filter, setFilter] = useState<Filter>("All");
  // Moves the mock panel adds; only shown on sample data.
  const [panel] = useSharedState(LIVE_MOVES_KEY, NO_MOVES);
  const state = useExploreMoves(slug);
  const { follows } = useFollows();

  const read: ExploreMove[] = state.status === "ready" ? (state.data ?? []) : [];
  const added: ExploreMove[] =
    dataSource("explore") === "mock"
      ? panel
          .filter((m) => m.industry === slug)
          .map((m) => ({
            ...m,
            companyHref: m.companyId ? `/companies/${m.companyId}` : undefined,
          }))
      : [];
  const all = [...added, ...read].sort((a, b) => a.daysAgo - b.daysAgo);
  const shown = all.filter((m) =>
    filter === "All"
      ? true
      : filter === "People you follow"
        ? m.personId !== undefined && follows.includes(m.personId)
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

      <Tabs
        variant="underline"
        activeId={filter}
        onChange={(id) => setFilter(id as Filter)}
        items={FILTERS.map((f) => ({ id: f, label: f }))}
      />

      <div className="mt-4">
        {shown.length ? (
          <ul className="divide-y divide-line rounded-md border border-line">
            {shown.map((m) => (
              <li key={m.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 max-w-xl">
                  <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span>{ago(m.daysAgo)}</span>
                    <Badge>{m.kind}</Badge>
                  </p>
                  <p className="mt-1 text-ink">{m.text}</p>
                  {m.note ? <p className="mt-1 text-sm text-ink-muted">{m.note}</p> : null}
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <Provenance kind={m.source} />
                    {m.sourceUrl ? (
                      <a
                        href={m.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="underline underline-offset-2"
                      >
                        {m.sourceName}
                      </a>
                    ) : (
                      <span>{m.sourceName}</span>
                    )}
                  </p>
                </div>
                {m.companyHref?.startsWith("https://") ? (
                  <a
                    href={m.companyHref}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sm font-sans-semibold text-ink underline underline-offset-4"
                  >
                    Open company site
                  </a>
                ) : m.companyHref ? (
                  <Link
                    href={m.companyHref}
                    className="text-sm font-sans-semibold text-ink underline underline-offset-4"
                  >
                    Open company
                  </Link>
                ) : m.personId ? (
                  <Link
                    href={`/contacts/${m.personId}`}
                    className="text-sm font-sans-semibold text-ink underline underline-offset-4"
                  >
                    Open person
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        ) : filter === "People you follow" ? (
          <EmptyBlock
            title="No news from people you follow"
            action={
              <Button href={`/explore/${slug}/people`} variant="quiet" size="sm">
                Find people to follow
              </Button>
            }
          >
            Follow a researcher, founder or investor and their news shows here.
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
    </div>
  );
}

export function ExploreMoving({ industry }: { industry?: string }) {
  const slug = useIndustrySlug(industry);
  return (
    <Screen what="what is moving">
      <MovingBody slug={slug} />
    </Screen>
  );
}
