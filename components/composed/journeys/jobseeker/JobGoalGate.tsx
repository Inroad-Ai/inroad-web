"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useHasJobGoal } from "@/lib/data/goals";

export function JobGoalGate({ children }: { children: ReactNode }) {
  const job = useHasJobGoal();
  if (job === null) {
    return (
      <div className="grid gap-3" role="status" aria-label="Loading">
        <Skeleton className="h-16 w-full rounded-md" />
        <Skeleton className="h-16 w-full rounded-md" />
        <Skeleton className="h-16 w-full rounded-md" />
      </div>
    );
  }
  if (!job) {
    return (
      <EmptyBlock
        title="This belongs to your Find a job pipeline"
        action={
          <Button href="/overview?goal=new" variant="quiet" size="sm">
            Add a pipeline
          </Button>
        }
      >
        Add that pipeline to see jobs here.
      </EmptyBlock>
    );
  }
  return <>{children}</>;
}
