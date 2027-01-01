"use client";

import { FindingsPanel } from "@/components/composed/journeys/FindingsPanel";
import { NextSteps } from "@/components/composed/journeys/NextSteps";
import { useGoalResearch } from "@/hooks/useGoalResearch";
import { useMatch } from "@/lib/data/match";

/** What research found for the goal and what to look into next. While the job search runs its
 * steps are already at the top of the page, so they are not listed here a second time. */
export function JobFindings({ goalId }: { goalId: string }) {
  const view = useGoalResearch(goalId);
  const match = useMatch();
  const searching = match.status === "ready" && match.data.state === "running";
  return (
    <div className="min-w-0 empty:hidden">
      <FindingsPanel view={view} showSteps={!searching} />
      <NextSteps view={view} />
    </div>
  );
}
