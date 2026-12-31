"use client";

import { useGoalResearch } from "@/hooks/useGoalResearch";
import { useGoals } from "@/lib/workspace/goals";

import { FindingsPanel } from "./FindingsPanel";
import { NextSteps } from "./NextSteps";

/** What research found for the goal in view and what to look into next, kept current while
 * research runs. Nothing is shown when there is none or it cannot be read: the page is
 * complete without it. */
export function GoalFindings() {
  const goalId = useGoals().active?.id;
  return goalId ? <Found key={goalId} goalId={goalId} /> : null;
}

function Found({ goalId }: { goalId: string }) {
  const view = useGoalResearch(goalId);
  return (
    <div className="mt-6 empty:hidden">
      <FindingsPanel view={view} />
      <NextSteps view={view} />
    </div>
  );
}
