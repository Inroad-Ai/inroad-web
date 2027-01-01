"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Ic } from "@/components/ui/kit";
import { useIndustryAsk } from "@/lib/data/explore";
import { earlyResults } from "@/lib/data/explore-preview";
import { askText } from "@/lib/explore/ask-words";

import { GoalFrame } from "./GoalFrame";
import { IndustryBuilding } from "./IndustryBuilding";
import { IndustryResults } from "./IndustryResults";
import type { SearchAsk } from "./IndustrySearch";

/** What a search turned into: opens at once when IntroLee has it, otherwise
 * shows the research, and then everything it found in the same place. */
export function SearchResult({ ask, onClose }: { ask: SearchAsk; onClose: () => void }) {
  const router = useRouter();
  const state = useIndustryAsk(ask.words, ask.location);
  const firstAnswer = useRef<string | null>(null);
  const where = ask.location ? `${ask.words} in ${ask.location}` : ask.words;

  const answer = state?.status === "ready" ? state.data : undefined;
  if (answer && firstAnswer.current === null) firstAnswer.current = answer.state;
  useEffect(() => {
    if (firstAnswer.current === "ready" && answer?.state === "ready" && answer.slug)
      router.push(`/explore/${answer.slug}`);
  }, [answer, router]);

  const close = (
    <Button variant="ghost" size="xs" onClick={onClose}>
      Close
    </Button>
  );

  if (!state || state.status === "loading" || firstAnswer.current === "ready")
    return <Skeleton className="h-40 rounded-card" />;
  if (answer?.state === "building")
    return (
      <IndustryBuilding
        name={answer.name ?? where}
        progress={answer.progress}
        found={earlyResults(answer.preview)}
      />
    );
  if (answer?.state === "ready" && answer.slug)
    return (
      <div className="grid min-w-0 grid-cols-1 gap-6">
        <GoalFrame
          eyebrow="Ready"
          title={answer.name ?? where}
          sub="Its companies, news and people are in. It is saved in your searches."
          aside={
            <div className="flex items-center gap-2">
              {close}
              <Button
                href={`/explore/${answer.slug}`}
                size="sm"
                icon={<Ic n="arrow" size="s" />}
                iconPosition="end"
              >
                Open
              </Button>
            </div>
          }
        />
        <IndustryResults slug={answer.slug} name={answer.name ?? where} />
      </div>
    );
  return (
    <GoalFrame eyebrow="Your search" title={where} aside={close}>
      <p className="mt-2 text-sm text-ink-muted" role="status">
        {askText(where, state)}
      </p>
    </GoalFrame>
  );
}
