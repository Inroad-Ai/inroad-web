"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Ic } from "@/components/ui/kit";
import {
  useExploreIndustries,
  useIndustryAsk,
  type ExploreIndustry,
  type IndustryAsk,
} from "@/lib/data/explore";
import type { DataState } from "@/lib/data/types";
import { askText } from "@/lib/explore/ask-words";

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

/** The goal's industry while it is not open yet. */
export function GoalWaiting({ goal }: { goal: Extract<HomeGoal, { kind: "asking" }> }) {
  const { ask, words } = goal;
  const name = (ask?.status === "ready" ? ask.data.name : undefined) ?? words;
  if (ask?.status === "ready" && ask.data.state === "building")
    return <BuildProgress name={name} progress={ask.data.progress} />;
  return (
    <GoalFrame eyebrow="Your goal" title={name}>
      <p className="mt-2 text-sm text-ink-muted" role="status">
        {askText(words, ask)}
      </p>
    </GoalFrame>
  );
}

export function GoalCard({ industry }: { industry: ExploreIndustry }) {
  const links = [
    { label: "Companies", href: `/explore/${industry.slug}`, icon: "building" },
    { label: "What is moving", href: `/explore/${industry.slug}/moving`, icon: "trend" },
    { label: "People", href: `/explore/${industry.slug}/people`, icon: "users" },
    { label: "Primer", href: `/explore/${industry.slug}/primer`, icon: "book" },
  ];
  return (
    <GoalFrame
      eyebrow="Your goal"
      title={industry.name}
      sub={<span className="line-clamp-2">{industry.paragraph ?? industry.blurb}</span>}
    >
      {industry.subAreas.length ? (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Parts of it">
          {industry.subAreas.slice(0, 6).map((a) => (
            <li key={a.name}>
              <Badge>{a.name}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <nav
        aria-label={`Inside ${industry.name}`}
        className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3 sm:grid-cols-4"
      >
        {links.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            className="flex min-h-9 items-center gap-2 rounded-md px-2 text-sm text-ink-muted transition-colors duration-fast hover:bg-surface-raised hover:text-ink touch:min-h-11"
          >
            <Ic n={l.icon} size="s" />
            {l.label}
          </Link>
        ))}
      </nav>
    </GoalFrame>
  );
}
