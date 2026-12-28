"use client";

import type { ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { invalidate } from "@/lib/data/use-live";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/** A page that only Meet people has: it waits for the goals, and says so plainly
 * when there is no goal or another journey is selected. */
export function MeetGate({ children }: { children: (goal: Goal) => ReactNode }) {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  if (!goalsLoaded && !goalsFailed) return <Skeleton className="h-64 rounded-card" />;
  if (!goalsLoaded) return <ErrorBlock what="your goals" onRetry={() => invalidate("goals")} />;
  if (!active || active.journey !== "meet_people") {
    return (
      <EmptyBlock
        title="This page is for Meet people"
        action={
          <Button href="/overview" size="sm" variant="quiet">
            Go to Home
          </Button>
        }
      >
        Pick a Meet people goal in the menu, or start one.
      </EmptyBlock>
    );
  }
  return <>{children(active)}</>;
}
