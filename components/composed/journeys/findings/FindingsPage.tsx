"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { useGoalResearch } from "@/hooks/useGoalResearch";
import { openFinding, resultsHeading, type FindingKind } from "@/lib/journeys/research";
import { useGoals } from "@/lib/workspace/goals";

import { FindingDetail } from "./FindingDetail";
import { FindingKinds } from "./FindingKinds";
import { FindingMark } from "./FindingMark";
import { FindingsList } from "./FindingsList";
import { ResearchStrip } from "./ResearchStrip";

/** What research finds for the goal in view, as it finds it: the results on the left, the one
 * picked and what to do with it on the right. */
export function FindingsPage() {
  const goalId = useGoals().active?.id;
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader
        title="Research results"
        icon="search"
        info="What we found on the web for your goal, each with the page it is from."
        back="/overview"
      />
      {goalId ? <Results key={goalId} goalId={goalId} /> : <Loading />}
    </div>
  );
}

function Loading() {
  return (
    <div role="status" aria-label="Loading results" className="grid gap-4 lg:grid-cols-2">
      <Skeleton className="h-72 rounded-card" />
      <Skeleton className="h-72 rounded-card max-lg:hidden" />
    </div>
  );
}

function Results({ goalId }: { goalId: string }) {
  const view = useGoalResearch(goalId);
  const [picked, setPicked] = useState(useSearchParams().get("open"));
  const [only, setOnly] = useState<FindingKind | null>(null);
  const { research, items, busy, outcome, startError } = view;

  if (!research && !busy) {
    return view.failed ? (
      <ErrorBlock what="your results" onRetry={() => void view.reload()} />
    ) : (
      <Loading />
    );
  }
  const list = only ? items.filter((f) => f.kind === only) : items;
  const open = openFinding(list, picked);

  return (
    <>
      {busy ? (
        <ResearchStrip view={view} tagline="Each result shows below as soon as it is found." />
      ) : null}
      {outcome ? (
        <Notice tone="neutral" boxed>
          {outcome}
        </Notice>
      ) : null}
      {/* With next steps to press, they say what went wrong. */}
      {startError && !research?.suggestions?.length ? <Notice boxed>{startError}</Notice> : null}

      {items.length || busy ? (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          <section className="min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-sm">
            <div className="grid gap-3 px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <h2 role="status" className="font-sans-semibold text-ink">
                  {resultsHeading(list, busy)}
                </h2>
                <TextLink href="/saved" className="shrink-0 text-sm">
                  Your saved list
                </TextLink>
              </div>
              <FindingKinds items={items} only={only} onChange={setOnly} />
            </div>
            <FindingsList list={list} openId={open?.id ?? null} busy={busy} onOpen={setPicked} />
          </section>
          <div className="grid min-w-0 grid-cols-1 gap-6 lg:sticky lg:top-4">
            <section
              aria-label="The result you picked"
              className="min-w-0 rounded-card border border-line bg-surface p-5 shadow-sm max-lg:hidden"
            >
              {open ? (
                <div key={open.id} className="animate-fade-in">
                  <div className="mb-4 flex items-start gap-3">
                    <FindingMark finding={open} />
                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-sans-semibold text-ink">
                        {open.name}
                      </h2>
                      {open.role || open.industry ? (
                        <p className="text-sm text-ink-muted">{open.role || open.industry}</p>
                      ) : null}
                    </div>
                  </div>
                  <FindingDetail finding={open} busy={busy} />
                </div>
              ) : (
                <div aria-hidden className="grid gap-4">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-9 w-3/4" />
                  <Skeleton className="h-20" />
                </div>
              )}
            </section>
            {busy ? null : <NextSteps view={view} narrow />}
          </div>
        </div>
      ) : research?.plan.status === "unavailable" ? (
        <EmptyBlock title="Research is not available right now">Try again in a moment.</EmptyBlock>
      ) : (
        <EmptyBlock title="No results yet">
          {research?.suggestions?.length
            ? "Press a step below and what we find shows here."
            : "What research finds for your goal shows here."}
        </EmptyBlock>
      )}
      {items.length || busy ? null : <NextSteps view={view} />}
    </>
  );
}
