"use client";

import Link from "next/link";

import { useState } from "react";

import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Badge } from "@/components/ui/Badge";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Ic } from "@/components/ui/kit";
import { useExploreIndustries, useExploreSearches } from "@/lib/data/explore";

import { HomeBody } from "./HomeBody";
import { useLastVisited } from "./hooks";
import { useGoalIndustry } from "./industry";
import { IndustrySearch, type SearchAsk } from "./IndustrySearch";
import { Recommended } from "./Recommended";
import { SearchHistory } from "./SearchHistory";
import { SearchResult } from "./SearchResult";
import { Trail } from "./Trail";

function ExploreHomeBody() {
  const { last, forget } = useLastVisited();
  const industries = useExploreIndustries();
  const searches = useExploreSearches();
  const goal = useGoalIndustry();
  const [ask, setAsk] = useState<SearchAsk | null>(null);
  const goalIndustry = goal.status === "ready" ? goal.industry : undefined;
  const places =
    searches.status === "ready"
      ? [...new Set(searches.data.map((s) => s.location).filter((p): p is string => !!p))].slice(
          0,
          4,
        )
      : [];

  return (
    <div>
      <PageTitle
        title="Explore an industry"
        sub="Search any industry and Inroad finds its companies, news and people. Your searches are kept, so you can come back to them."
      />

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="grid min-w-0 content-start gap-8 lg:col-span-2">
          <IndustrySearch
            places={places}
            onSearch={(next) => {
              setAsk(next);
              searches.reload();
            }}
          />
          {ask ? (
            <SearchResult
              key={`${ask.words}:${ask.location ?? ""}`}
              ask={ask}
              onClose={() => setAsk(null)}
            />
          ) : null}

          {goalIndustry ? <Recommended goal={goalIndustry} /> : null}

          <section aria-labelledby="all-industries">
            <h2 id="all-industries" className="font-serif text-xl text-ink">
              All industries
            </h2>
            {industries.status === "loading" ? (
              <Skeleton className="mt-4 h-48 rounded-md" />
            ) : industries.status === "error" ? (
              <Notice className="mt-4">{industries.message}</Notice>
            ) : industries.data.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                No industry is ready yet. Search for one above and Inroad prepares it.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {industries.data.map((i) => (
                  <li key={i.slug}>
                    <Link
                      href={`/explore/${i.slug}`}
                      className="group flex h-full flex-col rounded-lg border border-line bg-surface p-4 transition-colors duration-fast hover:border-line-strong"
                    >
                      <span className="flex items-center justify-between gap-2 font-sans-semibold text-ink">
                        {i.name}
                        {i.slug === goalIndustry?.slug ? (
                          <Badge tone="teal">Your goal</Badge>
                        ) : (
                          <span className="text-ink-muted group-hover:text-ink">
                            <Ic n="arrow" size="s" />
                          </span>
                        )}
                      </span>
                      <span className="mt-1 line-clamp-2 text-sm text-ink-muted">
                        {i.subAreas.length
                          ? i.subAreas
                              .slice(0, 3)
                              .map((a) => a.name)
                              .join(", ")
                          : i.blurb}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="grid content-start gap-8">
          <SearchHistory
            searches={searches}
            onReopen={(s) => setAsk({ words: s.words, location: s.location ?? undefined })}
          />
          {last ? (
            <section>
              <Eyebrow as="h2" className="mb-2">
                Continue
              </Eyebrow>
              <div className="flex items-center justify-between gap-3 border-t border-line py-2 text-sm">
                <Link
                  href={last.href}
                  className="min-w-0 truncate text-ink hover:underline hover:underline-offset-4"
                >
                  {last.label}
                </Link>
                <IconButton label="Remove this suggestion" onClick={forget} className="h-6 w-6">
                  <CloseIcon className="h-3 w-3" />
                </IconButton>
              </div>
            </section>
          ) : null}
          <p className="text-xs text-ink-muted">
            Everything here comes from public sources Inroad reads: company websites, job boards,
            news and investor pages.
          </p>
        </aside>
      </div>
    </div>
  );
}

/** With `withFeed` it is Home: the goal, the news and a side column instead of the industry grid. */
export function ExploreHome({ withFeed = false }: { withFeed?: boolean }) {
  return (
    <Screen what="Explore">
      <Trail crumbs={[]} />
      {withFeed ? <HomeBody /> : <ExploreHomeBody />}
    </Screen>
  );
}
