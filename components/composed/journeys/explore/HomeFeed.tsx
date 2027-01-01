"use client";

import { useState, type ReactNode } from "react";

import { NoMatch } from "@/components/composed/screen/NoMatch";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { usePagination } from "@/hooks/usePagination";
import { useExploreFeed, type ExploreFeedMove, type ExploreMove } from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { ANY, matches, shownFilters, valueFilter } from "@/lib/explore/lists";
import { homeNews } from "@/lib/explore/news";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { useFollows, useSaved } from "./hooks";
import { NewsRow } from "./NewsRow";

const KINDS = ["Funding", "Hiring", "Launches", "People", "News"] as const;
const GOAL_SIZE = 5;

function Rows({ moves, industry }: { moves: readonly ExploreFeedMove[]; industry: boolean }) {
  return (
    <ul>
      {moves.map((m) => (
        <NewsRow key={`${m.industrySlug}:${m.id}`} move={m} industry={industry} />
      ))}
    </ul>
  );
}

function Quiet({ children }: { children: ReactNode }) {
  return <p className="text-sm text-ink-muted">{children}</p>;
}

/** Home's news: what the person follows first, then their goal's industry, then the newest. */
export function HomeFeed({
  goal,
  moves,
}: {
  goal?: { slug: string; name: string };
  /** The news in the goal's industry. */
  moves?: Reloadable<ExploreMove[] | null>;
}) {
  const { follows } = useFollows();
  const { counts } = useSaved();
  const feed = useExploreFeed(`${follows.length}:${counts.total}`);
  const [kind, setKind] = useState<string>(ANY);
  const [query, setQuery] = useState("");

  const inGoal = moves?.status === "ready" ? (moves.data ?? []) : [];
  const news = homeNews(
    goal,
    inGoal,
    feed.status === "ready" ? feed.data : { items: [], newest: [] },
  );
  const all = [...news.followed, ...news.goal, ...news.newest];
  const keep = (m: ExploreFeedMove) =>
    (kind === ANY || m.kind === kind) && matches(query, m.text, m.industryName, m.domain);
  const followed = news.followed.filter(keep);
  const ofGoal = news.goal.filter(keep);
  const newest = news.newest.filter(keep);
  const pages = usePagination(newest, ROWS_PAGE, `${kind}:${query}`);
  const narrowed = kind !== ANY || query.trim() !== "";
  const clear = () => {
    setKind(ANY);
    setQuery("");
  };
  const loading = feed.status === "loading" || moves?.status === "loading";
  const shown = followed.length + ofGoal.length + newest.length;

  return (
    <section aria-labelledby="whats-new" className="grid min-w-0 grid-cols-1 gap-4">
      <div>
        <h2 id="whats-new" className="text-lg font-sans-semibold text-ink">
          What&apos;s new
        </h2>
        <Quiet>Funding, hiring and launches from the last 30 days.</Quiet>
      </div>
      {!loading && needsTools(all.length) ? (
        <ListTools
          find={{ label: "Search the news", value: query, onChange: setQuery }}
          filters={shownFilters([
            valueFilter({
              id: "kind",
              label: "Kind of news",
              all: "All news",
              value: kind,
              choices: KINDS.map((k) => ({
                id: k,
                label: k,
                count: all.filter((m) => m.kind === k).length,
              })),
              onChange: setKind,
            }),
          ])}
          onClear={narrowed ? clear : undefined}
        />
      ) : null}

      {loading ? (
        <ListSkeleton label="Loading the news" />
      ) : narrowed && shown === 0 ? (
        <NoMatch total={all.length} many="stories" onClear={clear} />
      ) : (
        <>
          {followed.length ? (
            <Panel
              title={`From what you follow (${feed.status === "ready" ? feed.data.following : 0} followed or saved)`}
            >
              <Rows moves={followed} industry />
            </Panel>
          ) : null}
          {goal && moves?.status === "error" ? (
            <ErrorBlock
              what={`the news about ${goal.name}`}
              message={moves.message}
              onRetry={moves.reload}
            />
          ) : goal && (ofGoal.length || !narrowed) ? (
            <Panel
              title={`In ${goal.name}, your goal`}
              action={
                <TextLink href={`/explore/${goal.slug}/moving`} className="shrink-0 text-sm">
                  See all
                </TextLink>
              }
            >
              {ofGoal.length ? (
                <Rows moves={ofGoal.slice(0, GOAL_SIZE)} industry={false} />
              ) : (
                <Quiet>New stories about {goal.name} show here as they come in.</Quiet>
              )}
            </Panel>
          ) : null}
          {feed.status === "error" ? (
            <ErrorBlock what="the news" message={feed.message} onRetry={feed.reload} />
          ) : newest.length || !narrowed ? (
            <Panel title="Across industries">
              {newest.length ? (
                <>
                  <Rows moves={pages.pageItems} industry />
                  <Pagination {...pages} onChange={pages.setPage} />
                </>
              ) : (
                <Quiet>New stories from the other industries show here as they come in.</Quiet>
              )}
            </Panel>
          ) : null}
          {feed.status === "ready" && feed.data.following === 0 ? (
            <Quiet>Follow a person or save a company, and their news shows here first.</Quiet>
          ) : null}
        </>
      )}
    </section>
  );
}
