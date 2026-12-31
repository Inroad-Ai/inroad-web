"use client";

import { useLaunch } from "@/components/composed/journeys/founder/launch/LaunchProvider";
import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderProduct, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { useFounderChecks } from "@/lib/data/founder-fit";

import { CHOOSE_INFO, FounderChoosing } from "./FounderChoosing";

function Header() {
  return <PageHeader title="How we choose" icon="lines" info={CHOOSE_INFO} />;
}

function Loading() {
  return (
    <>
      <Header />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" role="status" aria-label="Loading">
        <Skeleton className="h-96 rounded-card" />
        <Skeleton className="h-96 rounded-card" />
      </div>
    </>
  );
}

function ForProduct({ target }: { target: ProductRef }) {
  const product = useFounderProduct(target);
  const checks = useFounderChecks(target);
  const failed = product.status === "error" ? product : checks.status === "error" ? checks : null;
  if (failed) {
    return (
      <>
        <Header />
        <ErrorBlock
          what="your checks"
          message={failed.message}
          onRetry={() => {
            product.reload();
            checks.reload();
          }}
        />
      </>
    );
  }
  if (product.status !== "ready" || checks.status !== "ready") return <Loading />;
  return <FounderChoosing target={target} product={product.data} saved={checks.data.checks} />;
}

/** How we choose for a founder: one product at a time. */
export function FounderRules({ goalId }: { goalId: string }) {
  const { list, current } = useProductChoice(goalId);
  const launch = useLaunch();
  if (list.status === "loading") return <Loading />;
  if (!current) {
    return (
      <>
        <Header />
        <EmptyBlock
          title="No product yet"
          action={
            <Button size="sm" onClick={launch}>
              Add your website
            </Button>
          }
        >
          Customers are found for one product at a time.
        </EmptyBlock>
      </>
    );
  }
  return <ForProduct key={current.id} target={{ goalId, productId: current.id }} />;
}
