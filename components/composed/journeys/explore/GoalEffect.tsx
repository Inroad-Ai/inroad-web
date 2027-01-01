"use client";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatStrip } from "@/components/ui/StatStrip";
import { TextLink } from "@/components/ui/TextLink";
import { useExploreIndustry, type ExploreIndustry } from "@/lib/data/explore";
import { goalEffect } from "@/lib/explore/goal-effect";

import { WhereFrom } from "./ContinueRow";
import { useGoalIndustry } from "./industry";

const OPENS = [
  { label: "Home", href: "/overview", what: "Its numbers and its news." },
  { label: "People", href: "/explore/people", what: "The people and communities in it." },
  { label: "Learn", href: "/explore/primer", what: "A short read on how it works." },
];

function Numbers({ industry }: { industry: ExploreIndustry }) {
  // The list has the companies; the parts and problems come with the industry.
  const read = useExploreIndustry(industry.slug);
  const full = read.status === "ready" ? read.data : null;
  return (
    <StatStrip
      inset
      items={[
        { value: industry.companiesTotal.toLocaleString("en-US"), label: "companies" },
        ...(full
          ? [
              { value: full.subAreas.length, label: "parts" },
              { value: full.problems.length, label: "problems they solve" },
            ]
          : []),
      ]}
    />
  );
}

/** What the goal's industry changes on the other pages. Only reads: it never asks for an
 * industry to be built. */
export function GoalEffect() {
  const goal = useGoalIndustry();
  if (goal.status === "loading")
    return (
      <div role="status" aria-label="Loading">
        <Skeleton className="h-64 rounded-card" />
      </div>
    );
  if (goal.status === "error")
    return <ErrorBlock what="your industry" message={goal.message} onRetry={goal.reload} />;
  const { industry, words, first } = goal;
  return (
    <Panel title="What it changes">
      <div className="grid grid-cols-1 gap-4">
        <p className="text-sm text-ink-muted">
          {goalEffect({ name: industry?.name, words, first: first?.name })}
        </p>
        {industry ? (
          <>
            <Numbers industry={industry} />
            <ul className="text-sm">
              {OPENS.map((page) => (
                <li
                  key={page.href}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line py-2.5 first:border-t-0 first:pt-0"
                >
                  <TextLink href={page.href}>{page.label}</TextLink>
                  <span className="text-ink-muted">{page.what}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm">
            {words ? (
              <TextLink href="/live">See how far it is</TextLink>
            ) : (
              <TextLink href="/explore">Look at the industries</TextLink>
            )}
          </p>
        )}
        <p className="text-sm text-ink-muted">You can still search for and open any industry.</p>
        <WhereFrom />
      </div>
    </Panel>
  );
}
