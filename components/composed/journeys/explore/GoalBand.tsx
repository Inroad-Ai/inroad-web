"use client";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import {
  useExploreIndustries,
  useIndustryAsk,
  type ExploreIndustry,
  type IndustryAsk,
  type IndustryProgress,
} from "@/lib/data/explore";
import { earlyResults } from "@/lib/data/explore-preview";
import type { DataState } from "@/lib/data/types";
import { askText } from "@/lib/explore/ask-words";

import { GoalFrame } from "./GoalFrame";
import { useGoalIndustry } from "./industry";
import { IndustryBuilding } from "./IndustryBuilding";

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

/** How far the research on the goal's industry is, null before it has begun. Undefined when it
 * is not being researched. A moment passes between ready and open: that still counts. */
export function researching(
  goal: Extract<HomeGoal, { kind: "asking" }>,
): IndustryProgress | null | undefined {
  if (goal.ask?.status !== "ready") return undefined;
  const { state, progress } = goal.ask.data;
  if (state === "ready") return { step: "copy" };
  return state === "building" ? (progress ?? null) : undefined;
}

/** What the research has found so far, for the page to show before the industry is open. */
export const foundSoFar = (goal: Extract<HomeGoal, { kind: "asking" }>) =>
  goal.ask?.status === "ready" ? earlyResults(goal.ask.data.preview) : undefined;

/** The goal's industry while it is not open yet. */
export function GoalWaiting({ goal }: { goal: Extract<HomeGoal, { kind: "asking" }> }) {
  const { ask, words } = goal;
  const name = (ask?.status === "ready" ? ask.data.name : undefined) ?? words;
  const progress = researching(goal);
  if (progress !== undefined)
    return <IndustryBuilding name={name} progress={progress} found={foundSoFar(goal)} />;
  return (
    <GoalFrame eyebrow="Your goal" title={name}>
      <p className="mt-2 text-sm text-ink-muted" role="status">
        {askText(words, ask)}
      </p>
    </GoalFrame>
  );
}

/** The goal's industry once it is open: its name and what it is, in a few lines. */
export function GoalCard({ industry }: { industry: ExploreIndustry }) {
  return (
    <GoalFrame
      eyebrow="Your goal"
      title={industry.name}
      sub={industry.paragraph ?? industry.blurb}
      aside={
        <Button
          href={`/explore/${industry.slug}`}
          size="sm"
          icon={<Ic n="arrow" size="s" />}
          iconPosition="end"
        >
          Open
        </Button>
      }
    />
  );
}
