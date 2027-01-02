"use client";

import { useState, type ReactNode } from "react";

import { LiveLayout } from "@/components/composed/live-search/LiveLayout";
import { SmallSection } from "@/components/composed/live-search/SmallSection";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import type { RailStep } from "@/components/ui/StepRail";
import {
  useExploreMoves,
  useExploreOverview,
  useExplorePeople,
  useExplorePrimer,
} from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import {
  partTitle,
  readyParts,
  YOURS,
  type PartId,
  type PartRead,
} from "@/lib/explore/industry-steps";
import { counted } from "@/lib/explore/lists";

import { CompaniesRead } from "./CompaniesRead";
import { railOf } from "./industry-rail";
import { communityItem, partItem, personItem, problemItem, storyItem } from "./part-items";
import { ResultPanel, type Opened } from "./ResultPanel";

const readOf = <T,>(read: Reloadable<T | null>, count: (data: T) => number | null): PartRead => ({
  status: read.status,
  count: read.status === "ready" ? (read.data ? count(read.data) : 0) : null,
});

const dataOf = <T,>(read: Reloadable<T | null>): T | null =>
  read.status === "ready" ? read.data : null;

const problemOf = (read: Reloadable<unknown>, what: string) =>
  read.status === "error" ? (
    <ErrorBlock what={what} message={read.message} onRetry={read.reload} />
  ) : undefined;

/** Everything found about an industry that is open, each part as soon as it loads. Any card
 * opens in the side panel. */
export function IndustryResults({
  slug,
  name,
  yours,
}: {
  slug: string;
  name: string;
  /** What the person asked for, on their own Home. */
  yours?: ReactNode;
}) {
  const overview = useExploreOverview(slug);
  const news = useExploreMoves(slug);
  const people = useExplorePeople(slug);
  const primer = useExplorePrimer(slug);
  const [opened, setOpened] = useState<Opened | null>(null);

  const steps = railOf(
    readyParts({
      companies: readOf(overview, (data) => data.industry.companiesTotal),
      parts: readOf(overview, (data) => data.market.parts.length),
      news: readOf(news, (data) => data.length),
      people: readOf(people, (data) => data.people.length),
      problems: readOf(overview, (data) => data.industry.problems.length),
      primer: readOf(primer, () => null),
      communities: readOf(people, (data) => data.communities.length),
    }),
  );
  const step = (id: PartId) => steps.find((each) => each.id === id) as RailStep;

  const market = dataOf(overview)?.market;
  const parts = [...(market?.parts ?? [])].sort((a, b) => b.companies - a.companies);
  const stories = dataOf(news) ?? [];
  const named = dataOf(people)?.people ?? [];
  const problems = dataOf(overview)?.industry.problems ?? [];
  const read = dataOf(primer);
  const communities = dataOf(people)?.communities ?? [];
  const page = `/explore/${slug}`;

  return (
    <>
      <LiveLayout steps={steps} told={yours ? YOURS : undefined} searching={false}>
        <CompaniesRead read={overview} onOpen={setOpened} />
        <SmallSection
          step={step("parts")}
          searching={false}
          title={partTitle("parts", parts.length)}
          items={parts.map((part) => ({
            ...partItem(part),
            onOpen: () =>
              setOpened({
                kind: "part",
                part,
                companies: (market?.companies ?? []).filter((c) => c.subIndustry === part.name),
              }),
          }))}
          words={["part", "parts"]}
          problem={problemOf(overview, "the parts")}
          empty="The parts show here once enough companies are read."
        />
        <SmallSection
          step={step("news")}
          searching={false}
          title={partTitle("news", stories.length)}
          sub={stories.length ? "From the last 30 days, newest first." : undefined}
          items={stories.map((move) => storyItem(move, setOpened))}
          words={["story", "stories"]}
          href={`${page}/moving`}
          problem={problemOf(news, "the news")}
          empty="No news in the last 30 days. New stories show here as they come in."
        />
        <SmallSection
          step={step("people")}
          searching={false}
          title={partTitle("people", named.length)}
          items={named.map((person) => personItem(person, setOpened))}
          words={["person", "people"]}
          href={`${page}/people`}
          problem={problemOf(people, "the people")}
          empty="No one named yet. People show here once a public page names them."
        />
        <SmallSection
          step={step("problems")}
          searching={false}
          title={partTitle("problems", problems.length)}
          items={problems.map((problem) => ({
            ...problemItem(problem),
            onOpen: () =>
              setOpened({ kind: "problem", problem: problem.slug, title: problem.title }),
          }))}
          words={["problem", "problems"]}
          href={page}
          problem={problemOf(overview, "the problems")}
          empty="Not enough companies share a problem yet. We list a problem once several say it."
        />
        <SmallSection
          step={step("primer")}
          searching={false}
          items={
            read
              ? [
                  {
                    key: "primer",
                    icon: "book",
                    name: `How ${name} works`,
                    line: `${read.readMinutes} minute read, ${counted(read.sources.length, "source", "sources")}`,
                    onOpen: () => setOpened({ kind: "primer", primer: read }),
                  },
                ]
              : []
          }
          words={["primer", "primers"]}
          href={`${page}/primer`}
          action="Read the primer"
          problem={problemOf(primer, "the primer")}
          empty="Not written yet. We write it once enough sources are read, and every sentence names its source."
        />
        <SmallSection
          step={step("communities")}
          searching={false}
          title={partTitle("communities", communities.length)}
          items={communities.map(communityItem)}
          words={["community", "communities"]}
          href={`${page}/people`}
          problem={problemOf(people, "the communities")}
          empty="We have not listed a community for this industry yet."
        />
        {yours}
      </LiveLayout>
      {opened ? (
        <ResultPanel opened={opened} slug={slug} name={name} onClose={() => setOpened(null)} />
      ) : null}
    </>
  );
}
