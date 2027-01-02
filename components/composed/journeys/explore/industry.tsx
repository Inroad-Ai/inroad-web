"use client";

import { useParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock, ErrorBlock } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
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

/** The name of a page, shown while the page itself cannot be: loading, failed or not there. */
export interface PageName {
  title: string;
  icon: string;
}

function Framed({ page, children }: { page: PageName; children: ReactNode }) {
  return (
    <>
      <PageHeader title={page.title} icon={page.icon} />
      {children}
    </>
  );
}

/** The pages of one industry, for a route that may name it or not. */
export function IndustryRoute({
  industry,
  page,
  what,
  children,
}: {
  industry?: string;
  page: PageName;
  /** Said in the error, for example "the people in this industry". */
  what: string;
  children: (slug: string) => ReactNode;
}) {
  const slug = useIndustrySlug(industry);
  if (slug.status === "loading")
    return (
      <Framed page={page}>
        <PageSkeleton label={`Loading ${what}`} />
      </Framed>
    );
  if (slug.status === "error")
    return (
      <Framed page={page}>
        <ErrorBlock what={what} message={slug.message} onRetry={slug.reload} />
      </Framed>
    );
  if (slug.slug === null)
    return (
      <Framed page={page}>
        <NoIndustryYet />
      </Framed>
    );
  return <>{children(slug.slug)}</>;
}

export function NoIndustryYet() {
  return (
    <EmptyBlock
      title="Search for your first industry"
      action={
        <Button href="/explore" size="sm">
          Go to Explore
        </Button>
      }
    >
      Do it on the Explore page. Its people, news and primer show here once it is ready.
    </EmptyBlock>
  );
}

export function UnknownIndustry() {
  return (
    <EmptyBlock
      title="This industry is not ready yet"
      action={
        <Button href="/explore" size="sm">
          Search for it
        </Button>
      }
    >
      Search for it on the Explore page and Introlee prepares it, or open one that is ready.
    </EmptyBlock>
  );
}

/** Loading, error and "no such industry" for every Explore read. */
export function Loaded<T>({
  state,
  page,
  children,
  what = "this industry",
  missing = <UnknownIndustry />,
}: {
  state: Reloadable<T | null>;
  page: PageName;
  children: (data: T) => ReactNode;
  what?: string;
  missing?: ReactNode;
}) {
  if (state.status === "loading")
    return (
      <Framed page={page}>
        <PageSkeleton label={`Loading ${what}`} />
      </Framed>
    );
  if (state.status === "error")
    return (
      <Framed page={page}>
        <ErrorBlock
          what={what}
          message={state.message}
          onRetry={state.reload}
          back={{ href: "/explore", label: "Back to Explore" }}
        />
      </Framed>
    );
  if (state.data === null) return <Framed page={page}>{missing}</Framed>;
  return <>{children(state.data)}</>;
}
