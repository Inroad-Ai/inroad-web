"use client";

import Link from "next/link";

import { PageTitle } from "@/components/composed/workspace/PageTitle";
import type { Goal } from "@/lib/workspace/types";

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
      <PageTitle title="Your industry" sub={goal?.text ?? ""} />
      <section className="rounded-md border border-line p-5">
        <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
          Industry
        </p>
        <p className="mt-1 text-lg text-ink">{answer || "Not set"}</p>
      </section>
      <p className="mt-5 text-sm text-ink">
        <Link
          href={answer ? `/explore?q=${encodeURIComponent(answer)}` : "/explore"}
          className="underline underline-offset-4"
        >
          See the map of this industry
        </Link>
        : companies, roles they hire for, funding and investors from our data.
      </p>
      <p className="mt-4 text-sm text-ink-muted">
        Meanwhile you can{" "}
        <Link href="/profile" className="underline underline-offset-4">
          complete your profile
        </Link>
        .
      </p>
    </div>
  );
}
