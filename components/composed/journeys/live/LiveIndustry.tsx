"use client";

import { useRef, useState } from "react";

import { GoalWaiting, useHomeGoal } from "@/components/composed/journeys/explore/GoalBand";
import { GoalFrame } from "@/components/composed/journeys/explore/GoalFrame";
import type { SearchAsk } from "@/components/composed/journeys/explore/IndustrySearch";
import { SearchAnswer } from "@/components/composed/journeys/explore/SearchAnswer";
import { SearchHistory } from "@/components/composed/journeys/explore/SearchHistory";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useExploreSearches } from "@/lib/data/explore";
import { isGoalSearch, preparingText, stillPreparing } from "@/lib/explore/goal-effect";

import { NothingRunning } from "./NothingRunning";

/** An Explore goal's live work: its industry while it is prepared, then the person's searches.
 * Asking for a search again can start a failed build over, so a search is only checked when it
 * is pressed. The goal's industry is followed the way Home follows it. */
export function LiveIndustry({ idle }: { idle: boolean }) {
  const goal = useHomeGoal();
  const searches = useExploreSearches();
  const [opened, setOpened] = useState<SearchAsk | null>(null);
  /** It was being prepared while this page was open, so it is worth saying that it is ready. */
  const waited = useRef(false);

  const asking = goal.kind === "asking" ? goal : null;
  const state = asking?.ask?.status === "ready" ? asking.ask.data.state : null;
  if (state === "building" || state === "collecting") waited.current = true;
  const words = asking?.words;
  const others =
    searches.status === "ready"
      ? { ...searches, data: searches.data.filter((s) => !isGoalSearch(s, words)) }
      : searches;
  const waiting = searches.status === "ready" ? stillPreparing(searches.data, words).length : 0;
  const known = searches.status === "ready" && (goal.kind === "ready" || goal.kind === "none");

  return (
    <>
      {goal.kind === "loading" ? (
        <div role="status" aria-label="Loading">
          <Skeleton className="h-24 rounded-card" />
        </div>
      ) : null}
      {goal.kind === "error" ? (
        <ErrorBlock what="your industry" message={goal.message} onRetry={goal.reload} />
      ) : null}
      {asking ? <GoalWaiting goal={asking} /> : null}
      {goal.kind === "ready" && waited.current ? (
        <GoalFrame
          eyebrow="Ready"
          title={goal.industry.name}
          sub="Its companies, news and people are in."
          aside={
            <Button href={`/explore/${goal.industry.slug}`} size="sm">
              Open
            </Button>
          }
        />
      ) : null}
      {opened ? <SearchAnswer ask={opened} onClose={() => setOpened(null)} /> : null}
      {waiting && !opened ? (
        <p role="status" className="text-sm text-ink-muted">
          {preparingText(waiting)}
        </p>
      ) : null}
      {idle && known && !waiting && !opened && !waited.current ? (
        <NothingRunning
          action={
            <Button href="/explore" size="sm" variant="quiet">
              Explore an industry
            </Button>
          }
        >
          An industry shows here while it is being prepared.
        </NothingRunning>
      ) : null}
      <SearchHistory
        searches={others}
        onReopen={(s) => setOpened({ words: s.words, location: s.location ?? undefined })}
      />
    </>
  );
}
