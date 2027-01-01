"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { useSuggestions } from "@/hooks/useSuggestions";
import type { PrefillRow } from "@/lib/api-client/pending-paths";
import {
  regionsToSave,
  toggleRegion,
  type RegionOption,
  type WorkPreferenceOption,
} from "@/lib/onboarding";
import type { ConfirmedAnswers } from "@/lib/onboarding/confirm";
import {
  JOB_REGIONS,
  MAX_TITLE,
  titleChoices,
  toggleTitle,
  toggleWork,
  visibleRegions,
  WORK_MODES,
} from "@/lib/onboarding/job";
import {
  fallbackSuggestions,
  shownSuggestions,
  suggestBody,
  type SuggestContext,
} from "@/lib/onboarding/suggest";
import type { HomeGuess } from "@/lib/onboarding/home";
import { jobSummary } from "@/lib/onboarding/summary";

import { ChoiceChip } from "./ChoiceChip";
import { EffectsPanel } from "./EffectsPanel";
import { OnboardingFrame } from "./OnboardingFrame";
import { describedBy, Question } from "./Question";
import { SetupFooter } from "./SetupFooter";
import { SuggestionRow } from "./SuggestionRow";

type Fields = ConfirmedAnswers["fields"];

const HOME_HINT = "On-site and hybrid jobs are matched to this.";

/** Step 4, Find a job: titles, how they want to work, where they live, where they would move. */
export function StepJob({
  fields,
  rows,
  home: homeGuess,
  ask,
  hasResume,
  resumeCard,
  busy,
  error,
  onFields,
  onLocation,
  onBack,
  onFinish,
}: {
  fields: Fields;
  rows: PrefillRow[];
  /** Where they live, and where that came from, in the order of `homeGuess`. */
  home: HomeGuess | null;
  ask: SuggestContext;
  hasResume: boolean;
  resumeCard: ReactNode;
  busy: boolean;
  error: string | null;
  onFields: (next: Partial<Fields>) => void;
  onLocation: (location: string) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const home = homeGuess?.value ?? "";
  const homeFrom = homeGuess?.from ?? null;
  // Kept from the first render so a title stays on screen after it is unpicked.
  const [titles, setTitles] = useState(() => titleChoices(fields.target_roles));
  const titlesRemote = useSuggestions(
    ask.token,
    "job_titles",
    suggestBody("job_titles", { about: ask.about, goal: ask.goal }),
  );
  const titleIdeas = shownSuggestions({
    remote: titlesRemote,
    fallback: fallbackSuggestions("job_titles", { rows }),
    taken: titles,
  });
  const [typed, setTyped] = useState("");
  const [morePlaces, setMorePlaces] = useState(false);

  const work = fields.work_preference;
  const moving = work.includes("relocation");
  const shown = visibleRegions(fields.regions, morePlaces).map((region) => region.value);
  const summary = jobSummary({
    titles: fields.target_roles,
    work,
    home,
    regions: regionsToSave(work, fields.regions),
    hasResume,
  });

  function keepTitle(text: string) {
    const title = text.trim().slice(0, MAX_TITLE);
    if (!title) return;
    setTitles((current) => titleChoices(current, [title]));
    if (!fields.target_roles.some((role) => role.toLowerCase() === title.toLowerCase())) {
      onFields({ target_roles: [...fields.target_roles, title] });
    }
  }

  function addTitle() {
    keepTitle(typed);
    setTyped("");
  }

  return (
    <OnboardingFrame
      step={4}
      width="wide"
      title="Find a job"
      subtitle="We filled what we know. Only the job title is needed. Change anything else, or leave it."
      panel={<EffectsPanel summary={summary} />}
      peek={{ label: "What this changes", line: summary.line }}
      footer={
        <SetupFooter
          onBack={onBack}
          label="Find jobs for me"
          disabled={fields.target_roles.length === 0}
          loading={busy}
          onNext={onFinish}
        />
      }
    >
      <div className="grid gap-6">
        <Question
          id="job-titles"
          group
          label="Which job title are you looking for?"
          hint="We search for these titles. Pick all that fit."
        >
          {titles.length ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {titles.map((title) => (
                <ChoiceChip
                  key={title}
                  selected={fields.target_roles.some(
                    (role) => role.toLowerCase() === title.toLowerCase(),
                  )}
                  onClick={() =>
                    onFields({ target_roles: toggleTitle(fields.target_roles, title) })
                  }
                >
                  {title}
                </ChoiceChip>
              ))}
            </div>
          ) : null}
          <div className="flex gap-2">
            <Input
              aria-label="Another job title"
              className="max-sm:text-base"
              placeholder={titles.length ? "Another title" : "For example: product designer"}
              maxLength={MAX_TITLE}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addTitle();
                }
              }}
            />
            <Button variant="quiet" size="lg" disabled={!typed.trim()} onClick={addTitle}>
              Add
            </Button>
          </div>
          <SuggestionRow items={titleIdeas} onPick={keepTitle} />
        </Question>

        <Question
          id="job-work"
          group
          label="How you want to work (optional)"
          hint="Pick all that apply."
        >
          <div className="flex flex-wrap gap-2">
            {WORK_MODES.map((mode) => (
              <ChoiceChip
                key={mode.value}
                selected={work.includes(mode.value)}
                onClick={() =>
                  onFields({
                    work_preference: toggleWork(work, mode.value as WorkPreferenceOption),
                  })
                }
              >
                {mode.label}
              </ChoiceChip>
            ))}
          </div>
        </Question>

        <Question id="job-home" label="Where you live now (optional)" hint={HOME_HINT}>
          <Input
            id="job-home"
            autoComplete="address-level2"
            className="max-sm:text-base"
            placeholder="City"
            maxLength={200}
            aria-describedby={describedBy("job-home", HOME_HINT)}
            value={home}
            onChange={(event) => onLocation(event.target.value)}
          />
          {homeFrom && home ? (
            <p className="mt-1 text-xs text-ink-muted">
              Filled from {homeFrom}. Change it if you moved.
            </p>
          ) : null}
        </Question>

        {moving ? (
          <Question
            id="job-regions"
            group
            label="Where would you move?"
            hint="We also search these places."
          >
            <div className="flex flex-wrap items-center gap-2">
              {JOB_REGIONS.map((region) => (
                <ChoiceChip
                  key={region.value}
                  selected={fields.regions.includes(region.value)}
                  className={shown.includes(region.value) ? "" : "max-sm:hidden"}
                  onClick={() =>
                    onFields({
                      regions: toggleRegion(fields.regions, region.value as RegionOption),
                    })
                  }
                >
                  {region.label}
                </ChoiceChip>
              ))}
              {!morePlaces ? (
                <Button
                  variant="ghost"
                  size="lg"
                  className="text-accent-hover sm:hidden"
                  onClick={() => setMorePlaces(true)}
                >
                  More places
                </Button>
              ) : null}
            </div>
          </Question>
        ) : null}

        {resumeCard}
        {error ? <Notice boxed>{error}</Notice> : null}
      </div>
    </OnboardingFrame>
  );
}
