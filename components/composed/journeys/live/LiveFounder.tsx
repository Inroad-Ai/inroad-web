"use client";

import { SearchAgain } from "@/components/composed/journeys/founder/live/SearchAgain";
import { SearchStrip } from "@/components/composed/journeys/founder/live/SearchStrip";
import { LiveBuild } from "@/components/composed/journeys/founder/launch/LiveBuild";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useFounderSearch, useProductChoice, type ProductRef } from "@/lib/data/founder";
import { listDate } from "@/lib/founder/customers";
import { isSearching } from "@/lib/founder/live";
import { SEARCH_WORDS, taskOf } from "@/lib/founder/more";

import { NothingRunning } from "./NothingRunning";

function Search({ target, idle }: { target: ProductRef; idle: boolean }) {
  const search = useFounderSearch(target);
  if (search.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  const run = search.status === "ready" ? search.data : null;
  if (run && isSearching(run)) {
    const task = taskOf(run);
    if (task === "all") return <LiveBuild target={target} />;
    const { heading, tagline } = SEARCH_WORDS[task];
    return <SearchStrip run={run} heading={heading} tagline={tagline} />;
  }
  // Something else is running, such as reading the site: the list above says so.
  if (!idle) return null;
  const found = run?.status === "completed" ? (run.customers?.length ?? 0) : 0;
  return (
    <NothingRunning
      action={
        run ? (
          <>
            {found > 0 ? (
              <Button href="/companies" size="sm" variant="quiet">
                {`See the ${found} companies`}
              </Button>
            ) : null}
            <SearchAgain target={target} />
          </>
        ) : undefined
      }
    >
      {run?.finished_at
        ? `Last search finished ${listDate(run.finished_at) ?? ""}.`
        : "Searches show here while they work."}
    </NothingRunning>
  );
}

export function LiveFounder({ goalId, idle }: { goalId: string; idle: boolean }) {
  const { list, current } = useProductChoice(goalId);
  if (list.status === "loading") return <Skeleton className="h-48 rounded-card" />;
  if (!current) return idle ? <NothingRunning /> : null;
  return <Search target={{ goalId, productId: current.id }} idle={idle} />;
}
