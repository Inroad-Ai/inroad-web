"use client";

import Link from "next/link";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Ic } from "@/components/ui/kit";
import {
  useExploreIndustries,
  useIndustryAsk,
  type ExploreIndustry,
  type IndustryAsk,
} from "@/lib/data/explore";
import type { DataState } from "@/lib/data/types";

import { BuildProgress } from "./BuildProgress";
import { GoalFrame } from "./GoalFrame";
import { useGoalIndustry } from "./industry";

export type HomeGoal =
  | { kind: "none" }
  | { kind: "loading" }
  | { kind: "error"; message: string; reload: () => void }
  | { kind: "ready"; industry: ExploreIndustry }
  | { kind: "asking"; words: string; ask: DataState<IndustryAsk> | null };

/** The goal's industry: one IntroLee lists, or the person's words while IntroLee builds it. */
export function useHomeGoal(): HomeGoal {
  const goal = useGoalIndustry();
  const industries = useExploreIndustries();
  const words = goal.status === "ready" && !goal.industry ? goal.words : undefined;
  const ask = useIndustryAsk(words);
  if (goal.status === "loading") return { kind: "loading" };
  if (goal.status === "error") return { kind: "error", message: goal.message, reload: goal.reload };
  if (goal.industry) return { kind: "ready", industry: goal.industry };
  if (!words) return { kind: "none" };
  const slug = ask?.status === "ready" && ask.data.state === "ready" ? ask.data.slug : undefined;
  const built =
    slug && industries.status === "ready"
      ? industries.data.find((i) => i.slug === slug)
      : undefined;
  return built ? { kind: "ready", industry: built } : { kind: "asking", words, ask };
}

export function GoalBand({ goal }: { goal: HomeGoal }) {
  if (goal.kind === "none") return null;
  if (goal.kind === "loading") return <Skeleton className="h-44 rounded-lg" />;
  if (goal.kind === "error")
    return <ErrorBlock what="your goal" message={goal.message} onRetry={goal.reload} />;
  if (goal.kind === "ready") return <ReadyBand industry={goal.industry} />;
  const { ask, words } = goal;
  const name = (ask?.status === "ready" ? ask.data.name : undefined) ?? words;
  if (ask?.status === "ready" && ask.data.state === "building")
    return <BuildProgress name={name} progress={ask.data.progress} />;
  return (
    <GoalFrame tone="neutral" eyebrow="Your goal" title={name}>
      <p className="mt-3 text-sm text-ink-muted" role="status">
        {askText(words, ask)}
      </p>
    </GoalFrame>
  );
}

function ReadyBand({ industry }: { industry: ExploreIndustry }) {
  const sub = industry.paragraph ?? industry.blurb;
  const links = [
    { label: "Companies", href: `/explore/${industry.slug}`, icon: "building" },
    { label: "What is moving", href: `/explore/${industry.slug}/moving`, icon: "trend" },
    { label: "People", href: `/explore/${industry.slug}/people`, icon: "users" },
    { label: "Primer", href: `/explore/${industry.slug}/primer`, icon: "book" },
  ];
  return (
    <GoalFrame
      tone="teal"
      eyebrow="Your goal"
      title={industry.name}
      sub={<span className="line-clamp-2">{sub}</span>}
      aside={
        <Button
          href={`/explore/${industry.slug}`}
          size="sm"
          icon={<Ic n="arrow" size="s" />}
          iconPosition="end"
        >
          Explore {industry.name}
        </Button>
      }
    >
      {industry.subAreas.length ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Parts of it">
          {industry.subAreas.slice(0, 6).map((a) => (
            <li key={a.name}>
              <Badge>{a.name}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <nav
        aria-label={`Inside ${industry.name}`}
        className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-4"
      >
        {links.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-ink-muted transition-colors duration-fast hover:bg-surface-raised hover:text-ink"
          >
            <Ic n={l.icon} size="s" />
            {l.label}
          </Link>
        ))}
      </nav>
    </GoalFrame>
  );
}

export function askText(words: string, ask: DataState<IndustryAsk> | null): string {
  if (!ask || ask.status === "loading") return `Looking for ${words}…`;
  if (ask.status === "error") return `Could not check on ${words} just now. Reload to try again.`;
  const name = ask.data.name ?? words;
  switch (ask.data.state) {
    case "ready":
      return `Opening ${name}…`;
    case "collecting":
      return `Still collecting ${name}: ${ask.data.companies ?? 0} companies confirmed so far. It opens at 5, and this updates by itself.`;
    case "user_limit":
      return `No current news about ${name}. You have started 3 new industries, the most per person.`;
    case "daily_limit":
      return `No current news about ${name} yet. Today's new industries are used up; it can be started tomorrow.`;
    case "unavailable":
    case "failed":
      return `No current news about ${name}. It could not be built just now; it is tried again later.`;
    default:
      return `No current news about ${words}. IntroLee could not read it as an industry.`;
  }
}
