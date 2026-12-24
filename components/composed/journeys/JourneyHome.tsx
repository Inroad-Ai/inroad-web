"use client";

import Link from "next/link";

import type { Goal } from "@/lib/workspace/types";

import { ExploreHome } from "./explore/ExploreHome";
import { MeetHome } from "./people/MeetHome";

const text = (goal: Goal | undefined, key: string): string => {
  const value = goal?.intent?.[key];
  return typeof value === "string" ? value : "";
};

/** The first screen for meet people, and for explore: what they told us, and what is next. */
export function JourneyHome({
  goal,
  journey,
}: {
  goal: Goal | undefined;
  journey: "explore" | "meet_people";
}) {
  if (journey === "meet_people") return <MeetHome goal={goal} />;
  const answer = text(goal, "industry");
  return (
    <div>
      <ExploreHome withFeed />
      <p className="mt-5 text-sm text-ink">
        <Link
          href={answer ? `/explore/map?q=${encodeURIComponent(answer)}` : "/explore/map"}
          className="underline underline-offset-4"
        >
          See the map of this industry
        </Link>
        : companies, roles they hire for, funding and investors from our data.
      </p>
    </div>
  );
}
