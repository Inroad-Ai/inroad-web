"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { SelectableCard } from "@/components/ui/SelectableCard";
import type { JourneyId } from "@/lib/api-client/pending-paths";
import { journeyAvailable } from "@/lib/features";
import { decidePath } from "@/lib/journeys/path-choice";
import { useJourneyRecommendation } from "@/lib/journeys/recommend";
import type { IntakeEnding } from "@/lib/onboarding/intake";
import { fitting, PIPELINES, seedIntent } from "@/lib/onboarding/pick";

import { OnboardingFrame } from "./OnboardingFrame";
import { SetupFooter } from "./SetupFooter";

export type PathIntent = Record<string, unknown>;

/** Step 3: which pipeline Introlee starts with. What fits what they said starts picked. */
export function StepPath({
  suggested,
  preferred,
  saved,
  about,
  goal,
  intake,
  busy,
  error,
  onAddMore,
  onBack,
  onPick,
}: {
  /** The keyword reading, used only when the recommender cannot answer. */
  suggested: JourneyId;
  /** The path picked on the home page, if any. */
  preferred: JourneyId | null;
  /** The pipeline picked here before, if they came back. */
  saved: JourneyId | null;
  about: string;
  goal: string;
  /** How the short conversation ended; when present the recommender is not asked again. */
  intake: IntakeEnding | null;
  busy: boolean;
  error: string | null;
  onAddMore: () => void;
  onBack: () => void;
  onPick: (journey: JourneyId, seed: Record<string, string>) => void;
}) {
  const recommendation = useJourneyRecommendation(intake ? "" : goal, intake ? "" : about, 0);
  const [tapped, setTapped] = useState<JourneyId | null>(
    saved && journeyAvailable(saved) ? saved : null,
  );
  const choice = decidePath({
    intake,
    recommendation,
    keyword: suggested,
    available: journeyAvailable,
    preferred,
  });
  // Someone who skipped "In your own words" said nothing, so no card can fit what they
  // said and none starts picked.
  const silent = !about.trim() && !goal.trim() && !intake && !preferred;
  const fits = silent ? null : fitting(choice);
  const selected = tapped ?? fits;
  const options = choice?.kind === "options" ? choice.options : [];
  const unsure = choice?.kind === "unclear" || choice?.kind === "options";

  return (
    <OnboardingFrame
      step={3}
      width="wide"
      title="What should Introlee do first?"
      subtitle={
        silent
          ? "Pick one to start. You can start the others later."
          : "One now. You can start the others later."
      }
      footer={
        <SetupFooter
          onBack={onBack}
          label="Continue"
          disabled={!selected}
          loading={busy}
          onNext={() => selected && onPick(selected, seedIntent(choice, selected))}
        />
      }
    >
      {!choice && !silent ? (
        <div className="mb-4">
          <PipelineLoader variant="inline" heading="Reading what you told us to suggest one" />
        </div>
      ) : null}
      {unsure ? (
        <div className="mb-5 grid justify-items-start gap-3">
          <Notice tone="neutral" boxed>
            {choice.kind === "unclear"
              ? choice.reason ||
                "We could not tell what you want yet. Add what you do and what you want from the next few months."
              : "We are not sure yet, so we will not guess. Pick the closest one. You can change it later."}
          </Notice>
          <Button variant="quiet" size="lg" disabled={busy} onClick={onAddMore}>
            Add more details
          </Button>
        </div>
      ) : null}
      <ul className="grid gap-3 sm:grid-cols-2">
        {PIPELINES.filter((pipeline) => journeyAvailable(pipeline.id)).map((pipeline) => {
          const on = selected === pipeline.id;
          const reason =
            pipeline.id === fits && choice?.kind === "recommended"
              ? choice.reason
              : options.find((option) => option.journey === pipeline.id)?.reason;
          return (
            <li key={pipeline.id} className="min-w-0">
              <SelectableCard
                selected={on}
                className="h-full"
                onClick={() => setTapped(pipeline.id)}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-sans-bold text-ink">{pipeline.name}</span>
                  {pipeline.id === fits ? <Badge tone="teal">Fits what you said</Badge> : null}
                </span>
                <span className="mt-2 block text-xs text-ink-muted max-sm:hidden">You answer</span>
                <span className="block text-sm text-ink max-sm:hidden">{pipeline.answer}</span>
                <span className="mt-2 block text-xs text-ink-muted">You get</span>
                <span className="block text-sm text-ink">{pipeline.get}</span>
                {reason ? <span className="mt-2 block text-sm text-ink">{reason}</span> : null}
                <span className="mt-3 inline-block rounded-sm bg-surface-raised px-2 py-1 text-2xs font-sans-semibold text-ink-muted">
                  {pipeline.resume}
                </span>
              </SelectableCard>
            </li>
          );
        })}
      </ul>
      {choice?.kind === "recommended" && choice.assumed ? (
        <p className="mt-4 text-sm text-ink-muted">
          This is our best read from what you told us. Pick another one if it is not right.
        </p>
      ) : null}
      {error ? (
        <Notice boxed className="mt-6">
          {error}
        </Notice>
      ) : null}
    </OnboardingFrame>
  );
}
