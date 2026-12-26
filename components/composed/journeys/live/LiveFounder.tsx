"use client";

import { BestCustomers } from "@/components/composed/journeys/founder/live/BestCustomers";
import { SearchAgain } from "@/components/composed/journeys/founder/live/SearchAgain";
import { Searching } from "@/components/composed/journeys/founder/live/SearchGate";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderSearch, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { listDate } from "@/lib/founder/customers";
import { foundSoFar, isSearching, liveRun } from "@/lib/founder/live";

import { NothingRunning } from "./NothingRunning";

function Search({ target }: { target: ProductRef }) {
  const search = useFounderSearch(target);
  if (search.status === "loading") return <Skeleton className="h-48" />;
  const run = search.status === "ready" ? search.data : null;
  if (run && isSearching(run)) {
    const live = liveRun(run);
    return (
      <div className="space-y-6">
        <Searching run={run} />
        {live ? (
          <BestCustomers run={live} count={5} note={foundSoFar(live.customers?.length ?? 0)} />
        ) : null}
      </div>
    );
  }
  return (
    <EmptyBlock
      title="Nothing is running"
      action={run ? <SearchAgain target={target} /> : undefined}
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
