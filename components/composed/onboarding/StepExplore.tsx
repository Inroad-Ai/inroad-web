"use client";

import type { ReactNode } from "react";

import { Notice } from "@/components/ui/Notice";
import { useSuggestions } from "@/hooks/useSuggestions";
import { shownSuggestions, suggestBody, type SuggestContext } from "@/lib/onboarding/suggest";
import { exploreSummary } from "@/lib/onboarding/summary";

import { EffectsPanel } from "./EffectsPanel";
import { IndustryPicker } from "./IndustryPicker";
import { OnboardingFrame } from "./OnboardingFrame";
import { SetupFooter } from "./SetupFooter";
import { SuggestionRow } from "./SuggestionRow";

export const MAX_INDUSTRY = 120;

/** Step 4, Explore the market: one industry. */
export function StepExplore({
  industry,
  suggestion,
  ask,
  busy,
  error,
  resumeCard,
  onIndustry,
  onBack,
  onFinish,
}: {
  industry: string;
  /** An industry read from what they said, offered and never picked for them. */
  suggestion: string | null;
  ask: SuggestContext;
  busy: boolean;
  error: string | null;
  resumeCard: ReactNode;
  onIndustry: (industry: string) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const summary = exploreSummary(industry);
  const remote = useSuggestions(
    ask.token,
    "industry",
    suggestBody("industry", { about: ask.about, goal: ask.goal }),
  );
  const offer = shownSuggestions({
    remote,
    fallback: [],
    taken: [industry],
    first: suggestion?.trim() ? [{ text: suggestion.trim(), reason: "from what you told us" }] : [],
  });

  return (
    <OnboardingFrame
      step={4}
      width="wide"
      title="Explore the market"
      subtitle="Pick one industry. That is the only question."
      panel={<EffectsPanel summary={summary} />}
      peek={{ label: "What this changes", line: summary.line }}
      footer={
        <SetupFooter
          onBack={onBack}
          label="Show me the industry"
          disabled={!industry.trim()}
          loading={busy}
          onNext={onFinish}
        />
      }
    >
      <div className="grid gap-6">
        <div>
          <p className="text-sm text-ink-muted max-sm:sr-only">
            We gather its companies, its people and what is changing.
          </p>
          <SuggestionRow items={offer} onPick={(text) => onIndustry(text.slice(0, MAX_INDUSTRY))} />
        </div>
        <IndustryPicker value={industry} maxLength={MAX_INDUSTRY} onChange={onIndustry} />
        {resumeCard}
        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </OnboardingFrame>
  );
}
