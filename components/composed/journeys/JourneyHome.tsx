"use client";

import Link from "next/link";

import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { Goal } from "@/lib/workspace/types";

const text = (goal: Goal | undefined, key: string): string => {
  const value = goal?.intent?.[key];
  return typeof value === "string" ? value : "";
};

/** The first screen for a journey with no live data yet: what they told us, and what is next. */
export function JourneyHome({
  goal,
  journey,
}: {
  goal: Goal | undefined;
  journey: "founder" | "explore" | "meet_people";
}) {
  if (journey === "founder") {
    return (
      <div>
        <PageTitle title="Your product" sub={goal?.text ?? ""} />
        <Notice tone="neutral" boxed>
          Describe your product once and every search uses it. Customer search starts after that.
        </Notice>
        <Button href="/product" className="mt-5">
          Open your product
        </Button>
      </div>
    );
  }
  const explore = journey === "explore";
  const answer = explore ? text(goal, "industry") : text(goal, "who");
  const why = text(goal, "why");
  return (
    <div>
      <PageTitle
        title={explore ? "Your industry" : "Who you want to meet"}
        sub={goal?.text ?? ""}
      />
      <section className="rounded-md border border-line p-5">
        <p className="text-xs font-sans-semibold uppercase tracking-wide text-ink-muted">
          {explore ? "Industry" : "Who"}
        </p>
        <p className="mt-1 text-lg text-ink">{answer || "Not set"}</p>
        {!explore && why ? <p className="mt-2 text-sm text-ink-muted">Why: {why}</p> : null}
      </section>
      <Notice tone="neutral" boxed className="mt-5">
        This path is not open yet. We saved what you told us and will use it when it opens.
      </Notice>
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
