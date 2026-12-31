"use client";

import { Fragment, type ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useProductChoice, type ProductRef } from "@/lib/data/founder";
import { useGoals } from "@/lib/workspace/goals";

import { useLaunch } from "../launch/LaunchProvider";

export function LoadingRows({ label }: { label: string }) {
  return (
    <div className="grid gap-3" role="status" aria-label={label}>
      <Skeleton className="h-20 w-full rounded-md" />
      <Skeleton className="h-20 w-full rounded-md" />
      <Skeleton className="h-20 w-full rounded-md" />
    </div>
  );
}

/** A founder's products and their searches belong to one founder goal, so these screens need it to be active. */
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
        <PageHeader title={title} />
        <EmptyBlock
          title="This belongs to your Find customers pipeline"
          action={
            <Button href="/overview?goal=new" variant="quiet" size="sm">
              Add a pipeline
            </Button>
          }
        >
          Switch to Find customers at the top of the menu, or add that pipeline.
        </EmptyBlock>
      </>
    );
  }
  // The key starts the screen fresh when another founder goal becomes active.
  return <Fragment key={active.id}>{children(active.id)}</Fragment>;
}

function Products({
  goalId,
  title,
  children,
}: {
  goalId: string;
  title: string;
  children: (target: ProductRef) => ReactNode;
}) {
  const { list, current } = useProductChoice(goalId);
  const launch = useLaunch();
  if (list.status === "loading") return <LoadingRows label={`Loading ${title.toLowerCase()}`} />;
  if (list.status === "error") {
    return (
      <>
        <PageHeader title={title} />
        <EmptyBlock
          title="Your products did not load"
          action={
            <Button variant="quiet" size="sm" onClick={list.reload}>
              Try again
            </Button>
          }
        >
          {list.message}
        </EmptyBlock>
      </>
    );
  }
  if (!current) {
    return (
      <>
        <PageHeader title={title} />
        <EmptyBlock
          title="Which product should we find customers for?"
          action={
            <Button variant="primary" size="sm" onClick={launch}>
              Add your website
            </Button>
          }
        >
          Customers, competitors and the market are found for one product at a time.
        </EmptyBlock>
      </>
    );
  }
  // The key starts the screen fresh when another product is put on screen.
  return <Fragment key={current.id}>{children({ goalId, productId: current.id })}</Fragment>;
}

/** The product on screen, picked in the product menu at the top right. */
export function ProductGate({
  title,
  children,
}: {
  title: string;
  children: (target: ProductRef) => ReactNode;
}) {
  return (
    <GoalGate title={title}>
      {(goalId) => (
        <Products goalId={goalId} title={title}>
          {children}
        </Products>
      )}
    </GoalGate>
  );
}
