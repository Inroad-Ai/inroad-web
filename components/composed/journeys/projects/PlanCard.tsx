"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { previewProject } from "@/lib/api-client/client";
import { askGoalId } from "@/lib/ask/live";
import { ensureValidAccessToken } from "@/lib/auth-native/browser";
import { dataSource } from "@/lib/data/flags";
import { planFor } from "@/lib/projects/projects";
import { useGoals } from "@/lib/workspace/goals";
import type { JourneyKey } from "@/lib/workspace/types";

const LIVE = dataSource("ask") === "live";

type Row = { id: string; label: string; asks: boolean };

/** The real plan from inroad-agents in live mode (null while it loads or if it fails). */
function useLivePlan(sentence: string | undefined): Row[] | null {
  const { active } = useGoals();
  const goalId = askGoalId(active?.id);
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    if (!LIVE || !sentence || !goalId) return;
    let stale = false;
    void (async () => {
      const token = await ensureValidAccessToken();
      if (!token) return;
      const plan = await previewProject(goalId, sentence, token).catch(() => null);
      if (!stale && plan) setRows(plan.steps);
    })();
    return () => {
      stale = true;
    };
  }, [sentence, goalId]);
  return rows;
}

/** The plan shown before any work starts: each step with whether it runs freely or asks first. */
export function PlanCard({
  journey,
  sentence,
  onRun,
  onCancel,
  runLabel = "Run it",
}: {
  journey: JourneyKey;
  /** What the person asked for; in live mode the plan is made for it. */
  sentence?: string;
  onRun: () => void;
  onCancel?: () => void;
  runLabel?: string;
}) {
  const livePlan = useLivePlan(sentence);
  const sample = planFor(journey);
  const steps: Row[] =
    livePlan ?? sample.map((s) => ({ id: s.id, label: s.label, asks: s.permission !== "free" }));
  const seconds = sample.reduce((sum, s) => sum + s.seconds, 0);
  return (
    <div className="rounded-md border border-line-strong bg-surface p-4">
      <p className="text-sm font-sans-semibold text-ink">Here is what I would do</p>
      <ol className="mt-3 divide-y divide-line">
        {steps.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-2xs text-on-ink">
              {i + 1}
            </span>
            <span className="flex-1 text-ink">{s.label}</span>
            <Badge tone={s.asks ? "amber" : "neutral"}>
              {s.asks ? "Asks first" : "Runs freely"}
            </Badge>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-ink-muted">
        {LIVE ? "It runs in the background." : `About ${seconds} seconds in test mode.`} Nothing is
        sent. Every message waits for your approval.
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={onRun}>
          {runLabel}
        </Button>
        {onCancel ? (
          <Button size="sm" variant="ghost" onClick={onCancel}>
            Not now
          </Button>
        ) : null}
      </div>
    </div>
  );
}
