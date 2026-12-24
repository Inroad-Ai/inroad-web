"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { industryNamed, useExploreIndustries, type ExploreIndustry } from "@/lib/data/explore";
import type { DataState } from "@/lib/data/types";
import { useGoals } from "@/lib/workspace/goals";

/** The industry the active Explore goal names: one in the database when the
 * person's words match it, otherwise just their words. */
export function useGoalIndustry():
  | { status: "loading" }
  | { status: "ready"; industry?: ExploreIndustry; words?: string; first?: ExploreIndustry } {
  const { active } = useGoals();
  const industries = useExploreIndustries();
  if (industries.status !== "ready") return { status: "loading" };
  const answer = active?.journey === "explore" ? active.intent?.industry : undefined;
  const words = typeof answer === "string" && answer.trim() ? answer.trim() : undefined;
  return {
    status: "ready",
    industry: industryNamed(words, industries.data),
    words,
    first: industries.data[0],
  };
}

/** The industry in the URL; on the short routes (/explore/people, /moving,
 * /primer) the goal's industry, else the first one in the database. Null while
 * that is still loading. */
export function useIndustrySlug(prop?: string): string | null {
  const params = useParams<{ industry?: string }>();
  const goal = useGoalIndustry();
  const fixed = prop ?? params?.industry;
  if (fixed) return fixed;
  if (goal.status === "loading") return null;
  return goal.industry?.slug ?? goal.first?.slug ?? "";
}

export function UnknownIndustry() {
  return (
    <EmptyBlock
      title="We do not have that industry"
      action={
        <Button href="/explore" variant="quiet" size="sm">
          Back to Explore
        </Button>
      }
    >
      We do not cover it yet. Pick one of the industries on the Explore page.
    </EmptyBlock>
  );
}

/** Loading, error and "no such industry" for every Explore read. */
export function Loaded<T>({
  state,
  children,
  missing = <UnknownIndustry />,
}: {
  state: DataState<T | null>;
  children: (data: T) => ReactNode;
  missing?: ReactNode;
}) {
  if (state.status === "loading") return <Skeleton className="h-64 rounded-md" />;
  if (state.status === "error") return <Notice>{state.message}</Notice>;
  if (state.data === null) return <>{missing}</>;
  return <>{children(state.data)}</>;
}

/** Links between the pages of one industry. */
export function IndustryNav({ slug, current }: { slug: string; current?: string }) {
  const items = [
    { id: "overview", label: "Overview", href: `/explore/${slug}` },
    { id: "people", label: "People", href: `/explore/${slug}/people` },
    { id: "moving", label: "What is moving", href: `/explore/${slug}/moving` },
    { id: "primer", label: "Primer", href: `/explore/${slug}/primer` },
  ];
  const tab =
    "relative inline-flex h-10 items-center px-3 font-sans-medium transition-colors duration-fast after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full";
  return (
    <nav
      aria-label="This industry"
      className="mb-5 flex flex-wrap gap-1 border-b border-line text-sm"
    >
      {items.map((i) =>
        i.id === current ? (
          <span key={i.id} aria-current="page" className={`${tab} text-ink after:bg-ink`}>
            {i.label}
          </span>
        ) : (
          <Link
            key={i.id}
            href={i.href}
            className={`${tab} text-ink-muted after:bg-transparent hover:text-ink hover:after:bg-line-strong`}
          >
            {i.label}
          </Link>
        ),
      )}
    </nav>
  );
}
