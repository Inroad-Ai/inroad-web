"use client";

import { useState } from "react";

import {
  useExploreMoves,
  useExploreOverview,
  useExplorePeople,
  useExplorePrimer,
} from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { readyParts, type PartRead } from "@/lib/explore/industry-steps";

import { CommunitiesPart, PeoplePart } from "./FoundPeople";
import { CompaniesPart, PartsPart } from "./FoundCompanies";
import { NewsPart, PrimerPart, ProblemsPart } from "./FoundReading";
import { IndustryRail } from "./IndustryRail";
import { ResultPanel, type Opened } from "./ResultPanel";

const readOf = <T,>(read: Reloadable<T | null>, count: (data: T) => number | null): PartRead => ({
  status: read.status,
  count: read.status === "ready" ? (read.data ? count(read.data) : 0) : null,
});

/** Everything found about an industry that is open, each part as soon as it loads. Any card
 * opens in the side panel. */
export function IndustryResults({ slug, name }: { slug: string; name: string }) {
  const overview = useExploreOverview(slug);
  const news = useExploreMoves(slug);
  const people = useExplorePeople(slug);
  const primer = useExplorePrimer(slug);
  const [opened, setOpened] = useState<Opened | null>(null);
  const shared = { slug, onOpen: setOpened };

  const parts = readyParts({
    companies: readOf(overview, (data) => data.industry.companiesTotal),
    parts: readOf(overview, (data) => data.market.parts.length),
    news: readOf(news, (data) => data.length),
    people: readOf(people, (data) => data.people.length),
    problems: readOf(overview, (data) => data.industry.problems.length),
    primer: { status: primer.status, count: null },
    communities: readOf(people, (data) => data.communities.length),
  });

  return (
    <>
      <IndustryRail parts={parts}>
        <CompaniesPart read={overview} onOpen={setOpened} />
        <PartsPart read={overview} onOpen={setOpened} />
        <NewsPart read={news} {...shared} />
        <PeoplePart read={people} {...shared} />
        <ProblemsPart read={overview} {...shared} />
        <PrimerPart read={primer} name={name} onOpen={setOpened} />
        <CommunitiesPart read={people} slug={slug} />
      </IndustryRail>
      {opened ? (
        <ResultPanel opened={opened} slug={slug} name={name} onClose={() => setOpened(null)} />
      ) : null}
    </>
  );
}
