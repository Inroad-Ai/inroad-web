"use client";

import { useParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderCall } from "@/lib/data/founder-calls";
import type { FounderCall } from "@/lib/founder/calls-api";

import { GoalGate } from "../live/GoalGate";

const loading = (
  <div aria-busy="true" aria-label="Loading" className="grid gap-4">
    <Skeleton className="h-32 w-full rounded-card" />
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-call">
      <Skeleton className="h-64 w-full rounded-card" />
      <Skeleton className="h-48 w-full rounded-card" />
    </div>
  </div>
);

function Loaded({
  goalId,
  title,
  children,
}: {
  goalId: string;
  title: string;
  children: (goalId: string, call: FounderCall) => ReactNode;
}) {
  const { id } = useParams<{ id: string }>();
  const state = useFounderCall(goalId, id);
  const plain = <PageHeader title={title} back="/deals" />;
  if (state.status === "loading") {
    return (
      <>
        {plain}
        {loading}
      </>
    );
  }
  if (state.status === "error") {
    return (
      <>
        {plain}
        <ErrorBlock
          what="this customer"
          message={state.message}
          onRetry={state.reload}
          back={{ href: "/deals", label: "Back to deals" }}
        />
      </>
    );
  }
  if (!state.data) {
    return (
      <>
        {plain}
        <EmptyBlock
          title="You have not written to them yet"
          action={
            <Button href="/companies" variant="quiet" size="sm">
              Open your companies
            </Button>
          }
        >
          Write your first email to this company, and you can plan the call here.
        </EmptyBlock>
      </>
    );
  }
  return <>{children(goalId, state.data)}</>;
}

/** One customer of the founder goal, with loading, error and not-written states. */
export function CustomerGate({
  title,
  children,
}: {
  title: string;
  children: (goalId: string, call: FounderCall) => ReactNode;
}) {
  return (
    <Screen>
      <GoalGate title={title}>
        {(goalId) => (
          <Loaded goalId={goalId} title={title}>
            {children}
          </Loaded>
        )}
      </GoalGate>
    </Screen>
  );
}
