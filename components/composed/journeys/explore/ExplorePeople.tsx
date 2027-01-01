"use client";

import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { ListTools } from "@/components/ui/ListTools";
import { usePagination } from "@/hooks/usePagination";
import {
  PEOPLE_TABS,
  useExploreIndustry,
  useExplorePeople,
  type ExploreIndustry,
} from "@/lib/data/explore";
import { ANY, counted, matches, shownFilters, valueFilter } from "@/lib/explore/lists";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";

import { Communities } from "./Communities";
import { useRememberVisit } from "./hooks";
import { IndustryRoute, Loaded, type PageName } from "./industry";
import { IndustryTop } from "./IndustryTop";
import { PersonRow } from "./PersonRow";

const PAGE: PageName = { title: "People in this industry", icon: "users" };
const WHAT = "the people in this industry";

function PeopleBody({ slug }: { slug: string }) {
  const state = useExploreIndustry(slug);
  const industry = state.status === "ready" ? state.data : null;
  useRememberVisit(
    industry ? { href: `/explore/${slug}/people`, label: `${industry.name}: people` } : null,
  );
  return (
    <Loaded state={state} page={PAGE} what={WHAT}>
      {(i) => <PeopleView slug={slug} industry={i} />}
    </Loaded>
  );
}

function PeopleView({ slug, industry }: { slug: string; industry: ExploreIndustry }) {
  const [kind, setKind] = useState<string>(ANY);
  const [query, setQuery] = useState("");
  const state = useExplorePeople(slug);
  const read = state.status === "ready" ? state.data : null;
  const everyone = read?.people ?? [];
  const communities = read?.communities ?? [];
  const people = everyone.filter(
    (p) =>
      (kind === ANY || p.tab === kind) &&
      matches(query, p.name, p.headline, ...p.why.map((w) => w.text)),
  );
  const pages = usePagination(people, ROWS_PAGE, `${kind}:${query}`);
  const narrowed = kind !== ANY || query.trim() !== "";
  const clear = () => {
    setKind(ANY);
    setQuery("");
  };

  return (
    <>
      <IndustryTop slug={slug} name={industry.name} current="people" label="People" />
      <ListPage
        {...PAGE}
        info="Founders, investors, researchers and communities, with why each is worth following."
        summary={
          everyone.length
            ? `${counted(everyone.length, "person", "people")} in ${industry.name}`
            : undefined
        }
        tools={
          needsTools(everyone.length) ? (
            <ListTools
              find={{ label: "Search people", value: query, onChange: setQuery }}
              filters={shownFilters([
                valueFilter({
                  id: "kind",
                  label: "Who they are",
                  all: "Everyone",
                  value: kind,
                  choices: PEOPLE_TABS.map((t) => ({
                    id: t,
                    label: t,
                    count: everyone.filter((p) => p.tab === t).length,
                  })),
                  onChange: setKind,
                }),
              ])}
              onClear={narrowed ? clear : undefined}
            />
          ) : null
        }
        pages={pages}
        aside={
          everyone.length || communities.length ? (
            <>
              <Communities communities={communities} slug={slug} />
              <p className="rounded-card bg-surface-raised p-4 text-sm text-ink">
                Following is silent: IntroLee adds their companies&apos; news to What is moving. No
                one is notified.
              </p>
            </>
          ) : null
        }
      >
        {state.status === "loading" ? (
          <ListSkeleton label="Loading the people" />
        ) : state.status === "error" ? (
          <ErrorBlock what={WHAT} message={state.message} onRetry={state.reload} />
        ) : people.length ? (
          <ul className="rounded-card border border-line bg-surface">
            {pages.pageItems.map((p) => (
              <PersonRow key={p.id} person={p} slug={slug} />
            ))}
          </ul>
        ) : everyone.length ? (
          <NoMatch total={everyone.length} many="people" onClear={clear} />
        ) : (
          <EmptyBlock
            title={`People in ${industry.name} are not read yet`}
            action={
              <Button href={`/explore/${slug}`} variant="quiet" size="sm">
                Back to {industry.name}
              </Button>
            }
          >
            We list founders named on a public page, and investors whose portfolio lists companies
            here.
          </EmptyBlock>
        )}
      </ListPage>
    </>
  );
}

export function ExplorePeople({ industry }: { industry?: string }) {
  return (
    <Screen>
      <IndustryRoute industry={industry} page={PAGE} what={WHAT}>
        {(slug) => <PeopleBody slug={slug} />}
      </IndustryRoute>
    </Screen>
  );
}
