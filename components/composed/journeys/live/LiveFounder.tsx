"use client";

import { BestCustomers } from "@/components/composed/journeys/founder/live/BestCustomers";
import { SearchAgain } from "@/components/composed/journeys/founder/live/SearchAgain";
import { Searching } from "@/components/composed/journeys/founder/live/SearchGate";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderSearch, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { listDate } from "@/lib/founder/customers";
import { foundSoFar, isSearching, liveRun } from "@/lib/founder/live";

import { NothingRunning } from "./NothingRunning";

function Search({ target, idle }: { target: ProductRef; idle: boolean }) {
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
  // Something else is running, such as reading the site: the list above says so.
  if (!idle) return null;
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

export function LiveFounder({ goalId, idle }: { goalId: string; idle: boolean }) {
  const { list, current } = useProductChoice(goalId);
  if (list.status === "loading") return <Skeleton className="h-48" />;
  if (!current) return idle ? <NothingRunning /> : null;
  return <Search target={{ goalId, productId: current.id }} idle={idle} />;
}
