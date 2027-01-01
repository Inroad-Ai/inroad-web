"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { ListSkeleton, PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { ListTools } from "@/components/ui/ListTools";
import { usePagination } from "@/hooks/usePagination";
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
import { ANY, counted, matches, shownFilters, valueFilter } from "@/lib/explore/lists";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { useFollows, useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { MoveRow } from "./MoveRow";

const PAGE: PageName = { title: "What is moving", icon: "trend" };
const WHAT = "what is moving in this industry";
const FOLLOWED: MovingFilter = "People you follow";
/** Kinds the feed can also send that have no name in the shared filters. */
const KINDS = [...MOVING_FILTERS.filter((f) => f !== "All"), "People", "News"];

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
    <Loaded state={state} page={PAGE} what={WHAT}>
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
  const [filter, setFilter] = useState<string>(initial === "All" ? ANY : initial);
  const [query, setQuery] = useState("");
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
  const passes = (m: ExploreMove, kind: string) =>
    kind === ANY
      ? true
      : kind === FOLLOWED
        ? (m.personId !== undefined && follows.includes(m.personId)) ||
          (m.domain !== undefined && followedDomains.has(m.domain))
        : m.kind === kind;
  const shown = all.filter((m) => passes(m, filter) && matches(query, m.text, m.note, m.domain));
  const pages = usePagination(shown, ROWS_PAGE, `${filter}:${query}`);
  const narrowed = filter !== ANY || query.trim() !== "";
  const clear = () => {
    setFilter(ANY);
    setQuery("");
  };

  return (
    <>
      <IndustryTop slug={slug} name={industry.name} current="moving" label={PAGE.title} />
      <ListPage
        {...PAGE}
        info="Funding, hiring, launches and people in this industry, over the last 30 days."
        summary={all.length ? counted(all.length, "story", "stories") : undefined}
        detail={`${industry.name}, last 30 days`}
        tools={
          needsTools(all.length) || (all.length > 0 && narrowed) ? (
            <ListTools
              find={{ label: "Search the news", value: query, onChange: setQuery }}
              filters={shownFilters([
                valueFilter({
                  id: "kind",
                  label: "Kind of news",
                  all: "All news",
                  value: filter,
                  choices: KINDS.map((k) => ({
                    id: k,
                    label: k,
                    count: all.filter((m) => passes(m, k)).length,
                  })),
                  onChange: setFilter,
                }),
              ])}
              onClear={narrowed ? clear : undefined}
            />
          ) : null
        }
        pages={pages}
        below={
          <p className="text-xs text-ink-muted">
            A portfolio listing is a funding signal, not a confirmed round amount. Who backs a
            company never changes how companies are ranked.
          </p>
        }
      >
        {state.status === "loading" ? (
          <ListSkeleton label="Loading the news" />
        ) : state.status === "error" ? (
          <ErrorBlock what={WHAT} message={state.message} onRetry={state.reload} />
        ) : shown.length ? (
          <ul className="rounded-card border border-line bg-surface">
            {pages.pageItems.map((m) => (
              <MoveRow key={m.id} move={m} />
            ))}
          </ul>
        ) : filter === FOLLOWED && !query ? (
          <EmptyBlock
            title={
              followedHere.length
                ? `You follow ${followedHere.map((p) => p.name).join(", ")}`
                : "Follow people to see their news here"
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
        ) : all.length ? (
          <NoMatch total={all.length} many="stories" onClear={clear} />
        ) : (
          <EmptyBlock
            title="No movement read yet"
            action={
              <Button href={`/explore/${slug}`} variant="quiet" size="sm">
                Back to {industry.name}
              </Button>
            }
          >
            Nothing with a source we could check in the last 30 days. New stories show here as they
            come in.
          </EmptyBlock>
        )}
      </ListPage>
    </>
  );
}

export function ExploreMoving({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} page={PAGE} what={WHAT}>
        {(slug) => (
          <Suspense fallback={<PageSkeleton label={`Loading ${WHAT}`} />}>
            <MovingBody slug={slug} />
          </Suspense>
        )}
      </IndustryRoute>
    </Screen>
  );
}
