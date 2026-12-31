"use client";

import { FindingsPanel } from "@/components/composed/journeys/FindingsPanel";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { useGoalResearch } from "@/hooks/useGoalResearch";
import { pipelineTagline, toLoaderSteps } from "@/lib/data/pipeline-loader";
import type { components } from "@/lib/api-client/schema";
import { pathName } from "@/lib/journeys/goals";
import { notListed, researchSteps, waysToReach } from "@/lib/journeys/research";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

type ResultItem = components["schemas"]["ResultItem"];

/** What agents is researching for a goal that has no search of its own: its live steps, what
 * it found, and next steps to press. */
export function GoalResearch() {
  const { active } = useGoals();
  return <Research key={active?.id} goal={active} />;
}

function Research({ goal: active }: { goal: Goal | undefined }) {
  const view = useGoalResearch(active?.id);
  const { research, failed, busy, picked } = view;
  const items = research?.results.items ?? [];
  const steps = researchSteps(toLoaderSteps(research?.plan.steps), busy);
  return (
    <Screen>
      <PageTitle
        title="What we are finding"
        sub={active ? `${pathName(active)} · ${active.text}` : ""}
      />
      {research?.plan.summary && !busy ? (
        <p className="mb-4 text-sm text-ink">{research.plan.summary}</p>
      ) : null}
      {failed ? (
        <p role="alert" className="mb-4 text-sm text-danger">
          Could not reach the research just now. Try again in a moment.
        </p>
      ) : null}
      {research?.plan.status === "unavailable" ? (
        <p className="rounded-md border border-line p-4 text-sm text-ink-muted">
          Research is not available right now.
        </p>
      ) : null}
      {busy || research?.plan.steps?.length ? (
        <div className="mb-6">
          <PipelineLoader
            heading={picked ? `Looking into: ${picked}` : "Researching your goal"}
            tagline={pipelineTagline(steps)}
            steps={steps}
          />
        </div>
      ) : null}
      <div className="mb-8 empty:hidden">
        <NeedsYou />
      </div>
      <section className="mb-8">
        <h2 className="font-display text-xl text-ink">What our research found</h2>
        {items.length ? (
          <ul className="mt-3 space-y-2">
            {items.map((item, i) => (
              <li key={`${item.name}-${i}`}>
                <ResearchItem item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-md border border-line p-4 text-sm text-ink-muted">
            {busy ? "Looking now. Results show here as they are found." : "Nothing found yet."}
          </p>
        )}
      </section>
      <FindingsPanel view={{ ...view, items: notListed(view.items, items) }} showSteps={false} />
      <NextSteps view={view} />
      <Button type="button" disabled={busy || !active} onClick={() => void view.start(null)}>
        {busy ? "Researching" : "Research again"}
      </Button>
    </Screen>
  );
}

/** One research finding, press to open and see every field the server returned.
 * Native disclosure so keyboard and screen readers work without any extra wiring. */
function ResearchItem({ item }: { item: ResultItem }) {
  const summary = [item.person_title, item.detail].filter(Boolean).join(", ");
  const fitBand =
    item.fit == null ? null : item.fit >= 80 ? "strong" : item.fit >= 65 ? "good" : "possible";
  return (
    <details className="group rounded-card border border-line transition hover:border-ink/25 open:border-ink/25">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-sans-semibold text-ink">{item.name}</span>
          {summary ? <span className="truncate text-ink-muted">{summary}</span> : null}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted">
          {fitBand ? (
            <span className="rounded-full border border-line px-2 py-0.5 text-ink">
              {item.fit} fit · {fitBand}
            </span>
          ) : null}
          {item.has_email ? (
            <span className="rounded-full border border-line px-2 py-0.5 text-ink">email</span>
          ) : null}
          <span aria-hidden className="transition group-open:rotate-180">
            {"\u2304"}
          </span>
        </span>
      </summary>
      <div className="space-y-3 border-t border-line p-4 text-sm">
        {item.why ? <p className="text-ink">{item.why}</p> : null}
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-ink-muted">
          {item.person ? (
            <>
              <dt className="text-ink">Person</dt>
              <dd>{item.person}</dd>
            </>
          ) : null}
          {item.stage ? (
            <>
              <dt className="text-ink">Stage</dt>
              <dd>{item.stage}</dd>
            </>
          ) : null}
          {item.detail ? (
            <>
              <dt className="text-ink">Detail</dt>
              <dd>{item.detail}</dd>
            </>
          ) : null}
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          {item.url ? (
            <Button
              size="xs"
              variant="quiet"
              className="border-solid"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open source
            </Button>
          ) : null}
          <Reach item={item} />
        </div>
      </div>
    </details>
  );
}

/** A way to write to a person who was found. Nothing on a company. */
function Reach({ item }: { item: ResultItem }) {
  const ways = waysToReach(item);
  if (!ways) return null;
  return (
    <Button size="xs" variant="primary" href={ways.href}>
      {ways.label}
    </Button>
  );
}
