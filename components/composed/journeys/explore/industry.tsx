"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { FEATURES } from "@/lib/features";
import {
  industryNamed,
  namesIndustry,
  useExploreIndustries,
  type ExploreIndustry,
} from "@/lib/data/explore";
import type { Reloadable } from "@/lib/data/types";
import { useGoals } from "@/lib/workspace/goals";

/** The industry the active Explore goal names: one in the database when the
 * person's words match it, otherwise just their words. `words` is left out when
 * the goal names no industry ("Understand an industry"), so nothing is built for it. */
export function useGoalIndustry():
  | { status: "loading" }
  | { status: "error"; message: string; reload: () => void }
  | { status: "ready"; industry?: ExploreIndustry; words?: string; first?: ExploreIndustry } {
  const { active } = useGoals();
  const industries = useExploreIndustries();
  if (industries.status === "error")
    return { status: "error", message: industries.message, reload: industries.reload };
  if (industries.status !== "ready") return { status: "loading" };
  const answer = active?.journey === "explore" ? active.intent?.industry : undefined;
  const said = typeof answer === "string" && answer.trim() ? answer.trim() : undefined;
  const industry = industryNamed(said, industries.data);
  return {
    status: "ready",
    industry,
    words: industry || namesIndustry(said) ? said : undefined,
    first: industries.data[0],
  };
}

/** The industry in the URL; on the short routes (/explore/people, /moving,
 * /primer) the goal's industry, else the first one in the database. A null
 * slug means there is no industry to show yet. */
export function useIndustrySlug(
  prop?: string,
):
  | { status: "loading" }
  | { status: "error"; message: string; reload: () => void }
  | { status: "ready"; slug: string | null } {
  const params = useParams<{ industry?: string }>();
  const goal = useGoalIndustry();
  const fixed = prop ?? params?.industry;
  if (fixed) return { status: "ready", slug: fixed };
  if (goal.status !== "ready") return goal;
  return { status: "ready", slug: goal.industry?.slug ?? goal.first?.slug ?? null };
}

/** The pages of one industry, for a route that may name it or not. */
export function IndustryRoute({
  industry,
  what,
  children,
}: {
  industry?: string;
  /** Said in the error, for example "the people in this industry". */
  what: string;
  children: (slug: string) => ReactNode;
}) {
  const slug = useIndustrySlug(industry);
  if (slug.status === "loading") return <Skeleton className="h-64 rounded-md" />;
  if (slug.status === "error")
    return <ErrorBlock what={what} message={slug.message} onRetry={slug.reload} />;
  if (slug.slug === null) return <NoIndustryYet />;
  return <>{children(slug.slug)}</>;
}

export function NoIndustryYet() {
  return (
    <EmptyBlock
      title="No industry to show yet"
      action={
        <Button href="/explore" variant="quiet" size="sm">
          Go to Explore
        </Button>
      }
    >
      Search for an industry on the Explore page. Its people, news and primer show here once it is
      ready.
    </EmptyBlock>
  );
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
  what = "this industry",
  missing = <UnknownIndustry />,
}: {
  state: Reloadable<T | null>;
  children: (data: T) => ReactNode;
  what?: string;
  missing?: ReactNode;
}) {
  if (state.status === "loading") return <Skeleton className="h-64 rounded-md" />;
  if (state.status === "error")
    return (
      <ErrorBlock
        what={what}
        message={state.message}
        onRetry={state.reload}
        back={{ href: "/explore", label: "Back to Explore" }}
      />
    );
  if (state.data === null) return <>{missing}</>;
  return <>{children(state.data)}</>;
}

/** Links between the pages of one industry. */
export function IndustryNav({ slug, current }: { slug: string; current?: string }) {
  const items = [
    { id: "overview", label: "Overview", href: `/explore/${slug}` },
    ...(FEATURES.exploreRedesign
      ? [
          { id: "map", label: "Market map", href: `/explore/${slug}/map` },
          { id: "companies", label: "Companies", href: `/explore/${slug}/companies` },
        ]
      : []),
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
