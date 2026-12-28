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
import { requireAccessToken } from "@/lib/auth-native/browser";
import { pathName } from "@/lib/journeys/goals";
import { researchIsBusy, waysToReach } from "@/lib/journeys/research";
import { useGoals } from "@/lib/workspace/goals";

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
        <h2 className="font-display text-xl text-ink">Found so far</h2>
        {items.length ? (
          <ul className="mt-3 divide-y divide-line rounded-md border border-line">
            {items.map((item, i) => (
              <li key={`${item.name}-${i}`} className="p-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ink underline underline-offset-4"
                    >
                      {item.name}
                    </a>
                  ) : (
                    <span className="text-ink">{item.name}</span>
                  )}
                  <span className="text-ink-muted">
                    {[item.person_title, item.detail].filter(Boolean).join(", ")}
                  </span>
                </div>
                {item.why ? <p className="mt-1 text-ink-muted">{item.why}</p> : null}
                <Reach item={item} />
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

/** A way to write to a person who was found. Nothing on a company. */
function Reach({ item }: { item: NonNullable<Research["results"]["items"]>[number] }) {
  const ways = waysToReach(item);
  if (!ways) return null;
  return (
    <div className="mt-3">
      <Button size="sm" variant="quiet" href={ways.href}>
        {ways.label}
      </Button>
    </div>
  );
}
