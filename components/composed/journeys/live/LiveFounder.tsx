"use client";

import { SearchAgain } from "@/components/composed/journeys/founder/live/SearchAgain";
import { Searching } from "@/components/composed/journeys/founder/live/SearchGate";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderSearch, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { listDate } from "@/lib/founder/customers";

import { NothingRunning } from "./NothingRunning";

function Search({ target }: { target: ProductRef }) {
  const search = useFounderSearch(target);
  if (search.status === "loading") return <Skeleton className="h-48" />;
  const run = search.status === "ready" ? search.data : null;
  if (run && (run.status === "pending" || run.status === "running")) return <Searching run={run} />;
  const found = run?.status === "completed" ? (run.customers?.length ?? 0) : 0;
  return (
    <EmptyBlock
      title="Nothing is running"
      action={
        run ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {found > 0 ? (
              <Button href="/companies" size="sm">
                {`See the ${found} companies`}
              </Button>
            ) : null}
            <SearchAgain target={target} />
          </div>
        ) : undefined
      }
    >
      {run?.finished_at
        ? `Last search finished ${listDate(run.finished_at) ?? ""}.`
        : "Searches show here while they work."}
    </EmptyBlock>
  );
}

export function LiveFounder({ goalId }: { goalId: string }) {
  const { list, current } = useProductChoice(goalId);
  if (list.status === "loading") return <Skeleton className="h-48" />;
  return current ? <Search target={{ goalId, productId: current.id }} /> : <NothingRunning />;
}
