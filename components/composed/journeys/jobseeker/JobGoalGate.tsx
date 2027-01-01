"use client";

import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { useHasJobGoal } from "@/lib/data/goals";

export function JobGoalGate({ children }: { children: ReactNode }) {
  const job = useHasJobGoal();
  if (job === null) {
    return <ListSkeleton label="Loading" />;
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
