"use client";

import { all, Arriving } from "@/components/composed/journeys/founder/launch/BuildSection";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ItemCard } from "@/components/ui/ItemCard";
import type { ExploreIndustry, ExploreMove, ExplorePrimer } from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { withoutMarks } from "@/lib/explore/industry-steps";
import { counted } from "@/lib/explore/lists";
import { companyOf, dayOf } from "@/lib/explore/news";

import { KindBadge } from "./KindBadge";
import { OpenTitle } from "./OpenTitle";
import type { OnOpen } from "./ResultPanel";
import { Nothing, PartBody, ResultSection } from "./ResultSection";

const NEWS = 4;
const PROBLEMS = 4;

export function NewsPart({
  read,
  slug,
  onOpen,
}: {
  read: Reloadable<ExploreMove[] | null>;
  slug: string;
  onOpen: OnOpen;
}) {
  const count = read.status === "ready" ? (read.data?.length ?? 0) : 0;
  return (
    <ResultSection
      id="news"
      title={count ? counted(count, "story", "stories") : "News"}
      sub="Funding, hiring and launches from the last 30 days, newest first."
      href={`/explore/${slug}/moving`}
      action={count ? all(count, "story", "stories") : undefined}
    >
      <PartBody read={read} what="the news">
        {(moves) =>
          moves?.length ? (
            <Arriving>
              {moves.slice(0, NEWS).map((move) => (
                <ItemCard
                  key={move.id}
                  lead={<Avatar name={companyOf(move)} size="sm" />}
                  title={
                    <OpenTitle onOpen={() => onOpen({ kind: "story", move })}>
                      {move.text}
                    </OpenTitle>
                  }
                  sub={dayOf(move.daysAgo)}
                  corner={<KindBadge kind={move.kind} />}
                />
              ))}
            </Arriving>
          ) : (
            <Nothing>No news in the last 30 days. New stories show here as they come in.</Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}

export function ProblemsPart({
  read,
  slug,
  onOpen,
}: {
  read: Reloadable<{ industry: ExploreIndustry } | null>;
  slug: string;
  onOpen: OnOpen;
}) {
  const count = read.status === "ready" ? (read.data?.industry.problems.length ?? 0) : 0;
  return (
    <ResultSection
      id="problems"
      title={count ? `${counted(count, "problem", "problems")} they solve` : "Problems"}
      href={`/explore/${slug}`}
      action={count > PROBLEMS ? all(count, "problem", "problems") : undefined}
    >
      <PartBody read={read} what="the problems">
        {(data) =>
          data?.industry.problems.length ? (
            <Arriving>
              {data.industry.problems.slice(0, PROBLEMS).map((problem) => (
                <ItemCard
                  key={problem.slug}
                  title={
                    <OpenTitle
                      href={`/explore/${slug}/${problem.slug}`}
                      onOpen={() =>
                        onOpen({ kind: "problem", problem: problem.slug, title: problem.title })
                      }
                    >
                      {problem.title}
                    </OpenTitle>
                  }
                  sub={counted(problem.companyCount, "company", "companies")}
                >
                  <p className="mt-2 line-clamp-3 text-ink">{problem.summary}</p>
                </ItemCard>
              ))}
            </Arriving>
          ) : (
            <Nothing>
              Not enough companies share a problem yet. We list a problem once several say it.
            </Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}

export function PrimerPart({
  read,
  name,
  onOpen,
}: {
  read: Reloadable<ExplorePrimer | null>;
  name: string;
  onOpen: OnOpen;
}) {
  return (
    <ResultSection id="primer" title="Primer" sub="A short read on how it works.">
      <PartBody read={read} what="the primer">
        {(primer) =>
          primer ? (
            // In a box of its own: a card fills its parent, and the heading is in there too.
            <div>
              <ItemCard
                title={`${name}: a primer`}
                sub={`${primer.readMinutes} minute read, ${counted(primer.sources.length, "source", "sources")}`}
                footer={
                  <Button size="sm" onClick={() => onOpen({ kind: "primer", primer })}>
                    Read it here
                  </Button>
                }
              >
                <p className="mt-3 line-clamp-4 text-ink">
                  {withoutMarks(primer.sections[0]?.paragraphs[0] ?? "")}
                </p>
              </ItemCard>
            </div>
          ) : (
            <Nothing>
              Not written yet. It is written once enough sources are read, and every sentence names
              its source.
            </Nothing>
          )
        }
      </PartBody>
    </ResultSection>
  );
}
