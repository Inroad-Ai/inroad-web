"use client";

import { createContext, Fragment, useContext, type ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useProductChoice, type ProductRef } from "@/lib/data/founder";
import { useGoals } from "@/lib/workspace/goals";

import { useLaunch } from "../launch/LaunchProvider";

/** Where a gate stands. In a side panel its waiting and its messages need the panel's own
 * frame around them, and a waiting shape that fits the record to come. */
export const GateFrame = createContext<{
  loading?: ReactNode;
  wrap: (content: ReactNode) => ReactNode;
}>({ wrap: (content) => content });

export function LoadingRows({ label }: { label: string }) {
  const { loading, wrap } = useContext(GateFrame);
  return wrap(loading ?? <ListSkeleton label={label} />);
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
  const { wrap } = useContext(GateFrame);
  if (!goalsLoaded) return <LoadingRows label={`Loading ${title.toLowerCase()}`} />;
  if (active?.journey !== "founder") {
    return wrap(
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
      </>,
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
  const { wrap } = useContext(GateFrame);
  if (list.status === "loading") return <LoadingRows label={`Loading ${title.toLowerCase()}`} />;
  if (list.status === "error") {
    return wrap(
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
      </>,
    );
  }
  if (!current) {
    return wrap(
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
      </>,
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
