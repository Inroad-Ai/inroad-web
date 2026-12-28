"use client";

import { useCallback, useEffect, useState } from "react";

import { FindingsPanel } from "@/components/composed/journeys/FindingsPanel";
import { NeedsYou } from "@/components/composed/journeys/NeedsYou";
import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import {
  fetchGoalResearch,
  runGoalResearch,
  type GoalResearch as Research,
} from "@/lib/api-client/client";
import type { components } from "@/lib/api-client/schema";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { pathName } from "@/lib/journeys/goals";
import { researchIsBusy, waysToReach } from "@/lib/journeys/research";
import { useGoals } from "@/lib/workspace/goals";

type ResultItem = components["schemas"]["ResultItem"];

const POLL_MS = 4_000;

const STEP_STATE: Record<string, string> = {
  running: "Working on it",
  done: "Done",
  failed: "Could not finish",
};

/** What agents is researching for a goal that has no search of its own: its live steps, what
 * it found, and next steps to press. */
export function GoalResearch() {
  const { active } = useGoals();
  const goalId = active?.id;
  const [research, setResearch] = useState<Research | null>(null);
  const [failed, setFailed] = useState(false);
  const [starting, setStarting] = useState(false);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (!goalId) return;
      try {
        setResearch(await fetchGoalResearch(goalId, await requireAccessToken(), signal));
        setFailed(false);
      } catch {
        if (!signal?.aborted) setFailed(true);
      }
    },
    [goalId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const busy = researchIsBusy(research?.plan.status) || starting;
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [busy, load]);

  const again = async () => {
    if (!goalId) return;
    setStarting(true);
    try {
      await runGoalResearch(goalId, null, await requireAccessToken());
      await load();
    } catch {
      setFailed(true);
    } finally {
      setStarting(false);
    }
  };

  const items = research?.results.items ?? [];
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
      {research?.plan.steps?.length ? (
        <ol className="mb-6 space-y-1 text-sm">
          {research.plan.steps.map((s, i) => (
            <li key={i} className="flex justify-between gap-3 rounded-md border border-line p-3">
              <span className="text-ink">{String(s.label)}</span>
              <span className="text-ink-muted">
                {String(s.detail ?? STEP_STATE[String(s.state)] ?? "")}
              </span>
            </li>
          ))}
        </ol>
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
      <FindingsPanel findings={research?.findings} />
      <NextSteps goalId={goalId} research={research} onStarted={() => load()} />
      <Button type="button" disabled={busy || !goalId} onClick={() => void again()}>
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
