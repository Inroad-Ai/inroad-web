"use client";

import { useCallback, useEffect, useState } from "react";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import {
  fetchGoalResearch,
  runGoalResearch,
  type GoalResearch as Research,
} from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { researchIsBusy } from "@/lib/journeys/research";

/** The next steps agents suggested for a goal. Pressing one starts a run on that angle. */
export function NextSteps({
  goalId,
  research: given,
  onStarted,
}: {
  goalId: string | undefined;
  /** The research already loaded by the page; without it this loads its own. */
  research?: Research | null;
  onStarted?: () => Promise<void> | void;
}) {
  const [own, setOwn] = useState<Research | null>(null);
  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);
  const research = given === undefined ? own : given;

  const load = useCallback(async () => {
    if (!goalId || given !== undefined) return;
    try {
      setOwn(await fetchGoalResearch(goalId, await requireAccessToken()));
    } catch {
      setOwn(null);
    }
  }, [goalId, given]);

  useEffect(() => {
    void load();
  }, [load]);

  const press = async (index: number, label: string) => {
    if (!goalId) return;
    setStarting(true);
    setFailed(false);
    try {
      await runGoalResearch(goalId, index, await requireAccessToken(), label);
      await (onStarted ? onStarted() : load());
    } catch {
      setFailed(true);
    } finally {
      setStarting(false);
    }
  };

  const steps = research?.suggestions ?? [];
  if (!steps.length) return null;
  const busy = researchIsBusy(research?.plan.status) || starting;
  return (
    <section className="mb-8 mt-8">
      <h2 className="font-display text-xl text-ink">What to look into next</h2>
      {failed ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          That step could not start. The list may have changed; refresh and try again.
        </p>
      ) : null}
      <ul className="mt-3 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <li key={s.label}>
            <button
              type="button"
              disabled={busy}
              title={s.reason}
              onClick={() => void press(i, s.label)}
              className="rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:bg-surface-raised disabled:opacity-50"
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      {busy ? (
        <div className="mt-3">
          <PipelineLoader
            variant="inline"
            steps={[
              {
                label: "Working on the step you picked",
                detail: "Results show here when they are ready.",
                state: "running",
              },
            ]}
          />
        </div>
      ) : null}
    </section>
  );
}
