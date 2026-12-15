"use client";

import { Fragment, type ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGoals } from "@/lib/workspace/goals";

export function LoadingRows({ label }: { label: string }) {
  return (
    <div className="grid gap-3" role="status" aria-label={label}>
      <Skeleton className="h-20 w-full rounded-md" />
      <Skeleton className="h-20 w-full rounded-md" />
      <Skeleton className="h-20 w-full rounded-md" />
    </div>
  );
}

/** A product and its searches belong to one founder goal, so these screens need it to be active. */
export function GoalGate({
  title,
  children,
}: {
  title: string;
  children: (goalId: string) => ReactNode;
}) {
  const { active, goalsLoaded } = useGoals();
  if (!goalsLoaded) return <LoadingRows label={`Loading ${title.toLowerCase()}`} />;
  if (active?.journey !== "founder") {
    return (
      <>
        <PageTitle title={title} />
        <EmptyBlock
          title="This belongs to a founder goal"
          action={
            <Button href="/overview?goal=new" variant="quiet" size="sm">
              Add a goal
            </Button>
          }
        >
          Switch to your founder goal at the top of the menu, or add one, such as &quot;Find
          customers for my product&quot;.
        </EmptyBlock>
      </>
    );
  }
  // The key starts the screen fresh when another founder goal becomes active.
  return <Fragment key={active.id}>{children(active.id)}</Fragment>;
}
