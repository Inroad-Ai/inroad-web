"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import type { GoalResearchView } from "@/hooks/useGoalResearch";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";
import { researchSteps, type FindingKind } from "@/lib/journeys/research";

import { FindingRow } from "./FindingRow";

const SHOWN_AT_FIRST = 5;
export const FINDINGS_ID = "research-results";

const KINDS: { kind: FindingKind; label: string }[] = [
  { kind: "person", label: "People" },
  { kind: "company", label: "Companies" },
  { kind: "other", label: "Other" },
];

/** What agents' research found on the web for a goal. Results join the top of the list while
 * the research runs, and each one can be saved, asked about, opened or written to. */
export function FindingsPanel({
  view,
  showSteps = true,
}: {
  view: GoalResearchView;
  /** Off where the page already shows the steps of the run. */
  showSteps?: boolean;
}) {
  const [all, setAll] = useState(false);
  const [only, setOnly] = useState<FindingKind | null>(null);
  const { items, busy, picked, outcome, failed } = view;
  if (items.length === 0 && !busy && !outcome) return null;

  const kinds = KINDS.map((k) => ({ ...k, n: items.filter((f) => f.kind === k.kind).length }));
  const filters = kinds.filter((k) => k.n > 0);
  const list = only ? items.filter((f) => f.kind === only) : items;
  // Everything that just arrived is shown, however many there are.
  const first = Math.max(SHOWN_AT_FIRST, list.filter((f) => f.fresh).length);
  const more = list.length > first;

  return (
    <div id={FINDINGS_ID} className="scroll-mt-20">
      <Panel
        title="What our research found"
        action={
          items.length ? (
            <TextLink href="/saved" className="text-sm">
              Your saved list
            </TextLink>
          ) : null
        }
      >
        {busy && showSteps ? (
          <div className="mb-3">
            <PipelineLoader
              heading={picked ? `Looking into: ${picked}` : "Researching your goal"}
              tagline="Results join this list as each step ends. You can leave this page."
              steps={researchSteps(toLoaderSteps(view.research?.plan.steps), busy)}
              skeletonRows={1}
            />
          </div>
        ) : null}
        {busy && failed ? (
          <Notice tone="neutral" className="mb-3">
            We lost the connection for a moment. Still trying.
          </Notice>
        ) : null}
        {outcome ? (
          <Notice tone="neutral" boxed className="mb-3">
            {outcome}
          </Notice>
        ) : null}
        {filters.length > 1 ? (
          <div className="mb-1 flex flex-wrap gap-2" role="group" aria-label="Show only">
            <Chip selected={only === null} onClick={() => setOnly(null)}>
              All {items.length}
            </Chip>
            {filters.map((k) => (
              <Chip key={k.kind} selected={only === k.kind} onClick={() => setOnly(k.kind)}>
                {k.label} {k.n}
              </Chip>
            ))}
          </div>
        ) : null}
        <ul className="divide-y divide-line">
          {(all ? list : list.slice(0, first)).map((finding) => (
            <FindingRow
              key={finding.id}
              finding={finding}
              openAtFirst={!finding.fresh && finding.id === items[0]?.id}
            />
          ))}
        </ul>
        {busy && items.length === 0 ? (
          <div className="space-y-3 py-3">
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-10 rounded-md" />
          </div>
        ) : null}
        {more ? (
          <Button
            variant="quiet"
            size="sm"
            className="mt-2 border-solid"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? "Show fewer" : `Show all ${list.length}`}
          </Button>
        ) : null}
      </Panel>
    </div>
  );
}
