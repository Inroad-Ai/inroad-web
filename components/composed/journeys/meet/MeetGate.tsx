"use client";

import type { ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { invalidate } from "@/lib/data/use-live";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/** A page that only Meet people has: it waits for the goals, and says so plainly
 * when there is no goal or another journey is selected. */
export function MeetGate({
  page,
  children,
}: {
  /** The title to show until the page itself does, for a page that draws its own. */
  page?: { title: string; icon: string; info?: string };
  children: (goal: Goal) => ReactNode;
}) {
  const { active, goalsLoaded, goalsFailed } = useGoals();
  if (goalsLoaded && active?.journey === "meet_people") return <>{children(active)}</>;
  return (
    <>
      {page ? <PageHeader {...page} /> : null}
      {goalsLoaded ? (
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
      ) : goalsFailed ? (
        <ErrorBlock what="your goals" onRetry={() => invalidate("goals")} />
      ) : (
        <PageSkeleton label="Loading your goals" />
      )}
    </>
  );
}
