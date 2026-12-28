"use client";

import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import { useSuggestions } from "@/hooks/useSuggestions";
import type { PrefillRow } from "@/lib/api-client/pending-paths";
import { MAX_ABOUT, MAX_GOAL } from "@/lib/onboarding/intake";
import {
  addToText,
  fallbackSuggestions,
  shownSuggestions,
  suggestBody,
} from "@/lib/onboarding/suggest";
import { wordsSummary } from "@/lib/onboarding/summary";

import { EffectsPanel } from "./EffectsPanel";
import { OnboardingFrame } from "./OnboardingFrame";
import { describedBy, Question } from "./Question";
import { SetupFooter } from "./SetupFooter";
import { SuggestionRow } from "./SuggestionRow";

/** The quick starts the intake conversation offers too. */
export const STARTERS = [
  { label: "Find my next role", goal: "Find my next role" },
  { label: "Find customers for my product", goal: "Find customers for my product" },
  { label: "Explore an industry", goal: "Explore an industry" },
  { label: "Meet people", goal: "Meet people in my field" },
];

const ABOUT_HINT = "Used to suggest your pipeline and to fill the next screens.";
const GOAL_HINT = "A job, customers, people to meet, or a market to understand.";

/** Step 2, In your own words: who they are and what they want. */
export function StepTell({
  about,
  goal,
  rows,
  token,
  unreadable,
  error,
  busy,
  onChange,
  onBack,
  onNext,
}: {
  about: string;
  goal: string;
  /** What step 1 found, for the suggestion under "who you are". */
  rows: PrefillRow[];
  /** For asking the API for suggestions. */
  token: string | null;
  unreadable: boolean;
  error: string | null;
  /** True while the answers are being read, so nothing typed then is lost. */
  busy: boolean;
  onChange: (next: { about?: string; goal?: string }) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const summary = wordsSummary({ about, goal });
  const aboutRemote = useSuggestions(token, "about", suggestBody("about", { about }));
  const goalRemote = useSuggestions(token, "goal", suggestBody("goal", { about, goal }));
  const aboutIdeas = shownSuggestions({
    remote: aboutRemote,
    fallback: fallbackSuggestions("about", { rows }),
    taken: about,
  });
  const goalIdeas = shownSuggestions({
    remote: goalRemote,
    fallback: fallbackSuggestions("goal"),
    taken: goal,
  });
  const aboutError = unreadable
    ? "We did not understand that. Write a few words about what you do."
    : null;

  return (
    <OnboardingFrame
      step={2}
      width="wide"
      title="In your own words"
      subtitle="Two short answers. They pick your pipeline and fill the next screens, so you type less later."
      panel={<EffectsPanel summary={summary} />}
      peek={{ label: "What this changes", line: summary.line }}
      footer={
        <SetupFooter
          onBack={onBack}
          label="Continue"
          disabled={!about.trim()}
          loading={busy}
          onNext={onNext}
        />
      }
    >
      <div className="grid gap-6">
        <Question
          id="about"
          label="Who are you in one sentence?"
          hint={ABOUT_HINT}
          error={aboutError}
        >
          <Textarea
            id="about"
            className="max-sm:text-base"
            placeholder="What you do"
            maxLength={MAX_ABOUT}
            aria-describedby={describedBy("about", ABOUT_HINT, aboutError)}
            aria-invalid={unreadable || undefined}
            value={about}
            disabled={busy}
            onChange={(event) => onChange({ about: event.target.value })}
          />
          <SuggestionRow
            items={aboutIdeas}
            disabled={busy}
            onPick={(text) => onChange({ about: addToText(about, text) })}
          />
        </Question>
        <Question
          id="goal"
          label="What do you want in the next 90 days? (optional)"
          hint={GOAL_HINT}
        >
          <Textarea
            id="goal"
            className="max-sm:text-base"
            placeholder="In a few words"
            maxLength={MAX_GOAL}
            aria-describedby={describedBy("goal", GOAL_HINT)}
            value={goal}
            disabled={busy}
            onChange={(event) => onChange({ goal: event.target.value })}
          />
          <SuggestionRow
            items={goalIdeas}
            disabled={busy}
            onPick={(text) => onChange({ goal: addToText(goal, text) })}
          />
        </Question>
        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </OnboardingFrame>
  );
}
