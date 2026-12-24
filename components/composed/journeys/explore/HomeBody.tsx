"use client";

import { PageTitle } from "@/components/composed/workspace/PageTitle";

import { AskForm } from "./AskForm";
import { GoalBand, useHomeGoal } from "./GoalBand";
import { HomeFeed } from "./HomeFeed";
import { HomeSide } from "./HomeSide";

/** Home for an Explore goal: the question box, the goal band, the news and a side column. */
export function HomeBody() {
  const goal = useHomeGoal();
  const chosen = goal.kind === "ready" ? goal.industry : undefined;
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div>
      <p className="mb-1 text-xs text-ink-muted" suppressHydrationWarning>
        {today}
      </p>
      <PageTitle title="What do you want to understand?" />
      <AskForm />
      <GoalBand goal={goal} />
      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <HomeFeed goal={chosen} />
        </div>
        <HomeSide goalSlug={chosen?.slug} />
      </div>
    </div>
  );
}
