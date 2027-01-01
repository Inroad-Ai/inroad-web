"use client";

import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { CardsSkeleton } from "@/components/composed/screen/Skeletons";
import { CardGrid } from "@/components/ui/CardGrid";
import { ListTools } from "@/components/ui/ListTools";
import { usePagination } from "@/hooks/usePagination";
import { useExploreIndustries, useExploreSearches } from "@/lib/data/explore";
import { counted, matches } from "@/lib/explore/lists";
import { CARDS_PAGE, needsTools } from "@/lib/list-page";

import { ContinueRow, WhereFrom } from "./ContinueRow";
import { HomeBody } from "./HomeBody";
import { useGoalIndustry } from "./industry";
import { IndustryCard } from "./IndustryCard";
import { IndustrySearch, type SearchAsk } from "./IndustrySearch";
import { Recommended } from "./Recommended";
import { SearchHistory } from "./SearchHistory";
import { SearchResult } from "./SearchResult";

const PLACES = 4;

/** The search box is replaced when a search starts, so the keyboard moves to the answer. */
const focusOnMount = (el: HTMLElement | null) => el?.focus();

function ExploreHomeBody() {
  const industries = useExploreIndustries();
  const searches = useExploreSearches();
  const goal = useGoalIndustry();
  const [ask, setAsk] = useState<SearchAsk | null>(null);
  const [query, setQuery] = useState("");
  const goalIndustry = goal.status === "ready" ? goal.industry : undefined;
  const all = industries.status === "ready" ? industries.data : [];
  const shown = all.filter((i) => matches(query, i.name, i.blurb));
  const pages = usePagination(shown, CARDS_PAGE, query);
  const asked = searches.status === "ready" ? searches.data : [];
  const places = [...new Set(asked.flatMap((s) => (s.location ? [s.location] : [])))];

  return (
    <ListPage
      title="Explore an industry"
      icon="compass"
      info="Search any industry and IntroLee finds its companies, news and people. Your searches are kept, so you can come back to them."
      above={
        <>
          <IndustrySearch
            places={places.slice(0, PLACES)}
            onSearch={(next) => {
              setAsk(next);
              searches.reload();
            }}
          />
          {ask ? (
            <div
              key={`${ask.words}:${ask.location ?? ""}`}
              ref={focusOnMount}
              tabIndex={-1}
              className="outline-none"
            >
              <SearchResult ask={ask} onClose={() => setAsk(null)} />
            </div>
          ) : null}
        </>
      }
      summary={all.length ? counted(all.length, "industry", "industries") : undefined}
      detail="ready to open"
      tools={
        needsTools(all.length) ? (
          <ListTools
            find={{ label: "Find a ready industry", value: query, onChange: setQuery }}
            onClear={query ? () => setQuery("") : undefined}
          />
        ) : null
      }
      pages={pages}
      aside={
        <>
          <SearchHistory
            searches={searches}
            onReopen={(s) => setAsk({ words: s.words, location: s.location ?? undefined })}
          />
          {goalIndustry ? <Recommended goal={goalIndustry} /> : null}
          <ContinueRow />
          <WhereFrom />
        </>
      }
    >
      {industries.status === "loading" ? (
        <CardsSkeleton label="Loading the industries" />
      ) : industries.status === "error" ? (
        <ErrorBlock
          what="the industries"
          message={industries.message}
          onRetry={industries.reload}
        />
      ) : shown.length ? (
        <CardGrid items={pages.pageItems} keyOf={(i) => i.slug}>
          {(i) => <IndustryCard industry={i} mine={i.slug === goalIndustry?.slug} />}
        </CardGrid>
      ) : all.length ? (
        <NoMatch total={all.length} many="industries" onClear={() => setQuery("")} />
      ) : (
        <EmptyBlock title="Search for your first industry">
          Type one in the box above and IntroLee prepares it. It shows here once it is ready.
        </EmptyBlock>
      )}
    </ListPage>
  );
}

/** With `withFeed` it is Home: the goal, the news and a side column instead of the industry grid. */
export function ExploreHome({ withFeed = false }: { withFeed?: boolean }) {
  return <Screen>{withFeed ? <HomeBody /> : <ExploreHomeBody />}</Screen>;
}
