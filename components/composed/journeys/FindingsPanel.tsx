"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { GoalResearchView } from "@/hooks/useGoalResearch";
import type { FindingKind } from "@/lib/journeys/research";

import { FindingCard } from "./findings/FindingCard";
import { FindingKinds } from "./findings/FindingKinds";
import { ResearchStrip } from "./findings/ResearchStrip";

const SHOWN = 6;

/** The first results of a goal's research, each with what to do about it. The results page
 * has all of them. */
export function FindingsPanel({
  view,
  showSteps = true,
}: {
  view: GoalResearchView;
  /** Off where the page already shows the steps of the run. */
  showSteps?: boolean;
}) {
  const [only, setOnly] = useState<FindingKind | null>(null);
  const { items, busy, outcome } = view;
  if (items.length === 0 && !busy && !outcome) return null;
  const list = only ? items.filter((f) => f.kind === only) : items;

  return (
    <div className="grid grid-cols-1 gap-4">
      {busy && showSteps ? (
        <ResearchStrip
          view={view}
          tagline="Each result shows as soon as it is found. You can leave this page."
          action={
            <Button href="/findings" size="sm" variant="quiet" className="border-solid">
              Watch the results
            </Button>
          }
        />
      ) : null}
      {items.length || outcome ? (
        <Panel
          title="What our research found"
          action={
            items.length ? (
              <TextLink href="/findings" className="shrink-0 text-sm">
                See all {items.length}
              </TextLink>
            ) : null
          }
        >
          <div className="grid grid-cols-1 gap-3">
            {outcome ? (
              <Notice tone="neutral" boxed>
                {outcome}
              </Notice>
            ) : null}
            <FindingKinds items={items} only={only} onChange={setOnly} />
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {list.slice(0, SHOWN).map((finding) => (
                <FindingCard key={finding.id} finding={finding} />
              ))}
            </ul>
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
