"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import type { OnboardingDraft, PrefillRow } from "@/lib/api-client/pending-paths";
import { hasFullName, splitFullName } from "@/lib/onboarding/confirm";
import { greeting, headline, type Job, type LookupState } from "@/lib/onboarding/greeting";
import { lookedLines } from "@/lib/onboarding/live";
import { lookedLine, type ResumeShape } from "@/lib/onboarding/summary";

import { FactTiles } from "./FactTiles";
import { LookedPanel } from "./LookedPanel";
import { NameHeader } from "./NameHeader";
import { OnboardingFrame } from "./OnboardingFrame";
import { OwnLink, type LinkExtras } from "./OwnLink";
import { describedBy, Question } from "./Question";
import { SetupFooter } from "./SetupFooter";

export type { LookupState };

const ABOUT_HINT = "This fills the next screens for you. You can also leave it empty.";

/** Step 1, About you: what is public about the person, to check and fix. */
export function StepFound({
  lookup,
  draft,
  live = false,
  fresh,
  announce = "",
  token,
  error,
  resume,
  jobs = [],
  resumeBox,
  skipped = false,
  onSkipLookup,
  onChange,
  onRetry,
  onWrite,
  onNext,
}: {
  lookup: LookupState;
  draft: OnboardingDraft;
  /** The API saves facts source by source, so the card shows them as they arrive. */
  live?: boolean;
  /** Facts that just arrived, by key, with their value. */
  fresh?: Readonly<Record<string, string>>;
  /** What just arrived, in words, for screen readers. */
  announce?: string;
  token: string | null;
  error: string | null;
  /** What the resume holds, for the panel. */
  resume?: ResumeShape | null;
  /** Jobs from the resume, for the title. */
  jobs?: readonly Job[];
  /** The resume box or the story read from it. Null when their pipeline does not use one. */
  resumeBox: ReactNode;
  /** The person stopped the lookup. */
  skipped?: boolean;
  /** Stops waiting for the lookup. */
  onSkipLookup?: () => void;
  onChange: (rows: PrefillRow[], name: string | null, extras?: LinkExtras) => void;
  onRetry: () => void;
  /** What they typed as their one line. */
  onWrite: (about: string) => void;
  onNext: () => void;
}) {
  const [first] = splitFullName(draft.name);
  const { title, subtitle } = greeting({
    lookup,
    firstName: first,
    jobs,
    skipped,
    facts: draft.rows.length,
  });
  // Nothing to check, whether the lookup found nothing, found only a name or did not
  // finish: the screen only asks, so its button and note say so and no tile says "Not found".
  const blank = lookup !== "loading" && draft.rows.length === 0;
  const looked = lookedLines(live ? draft.sources : undefined, draft.rows, resume);
  const foundLines = looked.filter((line) => line.state === "found");
  const bio = draft.about.trim();
  const clear = () => onChange([], null);
  // Shown only once a fact is on the card: an empty card has nothing to clear.
  const clearable = draft.rows.length > 0;

  const card =
    lookup === "loading" && !live ? (
      <div
        className="grid gap-4 rounded-card border border-line bg-surface p-4"
        role="status"
        aria-label="Looking you up"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12" />
          <Skeleton className="h-6 w-48" />
        </div>
        <Skeleton className="h-20 w-full rounded-md" />
        <Skeleton className="h-20 w-full rounded-md" />
      </div>
    ) : (
      <div className="grid gap-4 rounded-card border border-line bg-surface p-3 sm:p-4">
        <NameHeader
          name={draft.name}
          headline={headline(draft.rows)}
          onName={(name) => onChange(draft.rows, name)}
        />
        {blank ? (
          <div className="grid gap-5">
            <Question
              id="one-line"
              label="What do you do, in one line? (optional)"
              hint={ABOUT_HINT}
            >
              <Input
                id="one-line"
                className="max-sm:text-base"
                placeholder="For example: backend engineer"
                maxLength={4000}
                aria-describedby={describedBy("one-line", ABOUT_HINT)}
                value={draft.about}
                onChange={(event) => onWrite(event.target.value)}
              />
            </Question>
            <OwnLink
              id="own-link"
              label="Or paste a link about you (optional)"
              hint="Your portfolio or website, LinkedIn, GitHub, YouTube or X. From a portfolio we also read its pages, links and resume."
              rows={draft.rows}
              name={draft.name}
              token={token}
              onChange={onChange}
            />
          </div>
        ) : (
          <>
            <FactTiles
              rows={draft.rows}
              pending={lookup === "loading"}
              fresh={fresh}
              onChange={(rows) => onChange(rows, draft.name)}
            />
            {bio ? (
              <figure
                className={`rounded-card bg-accent-subtle px-3 py-2 sm:px-4 ${
                  live ? "motion-safe:animate-arrive" : ""
                }`}
              >
                <blockquote className="text-sm font-sans-semibold text-ink sm:text-base">
                  &ldquo;{bio}&rdquo;
                </blockquote>
                <figcaption className="mt-1 text-xs text-ink-muted">
                  Your words. You can change them on the next step.
                </figcaption>
              </figure>
            ) : null}
            <OwnLink
              id="own-link"
              label="Add your own link"
              hint="Your portfolio or website, GitHub, YouTube, X or Threads. From a portfolio we also read its pages, links and resume."
              rows={draft.rows}
              name={draft.name}
              token={token}
              onChange={onChange}
            />
          </>
        )}
        {resumeBox}
        {clearable ? (
          <Button
            variant="ghost"
            size="md"
            className="justify-self-start sm:hidden"
            onClick={clear}
          >
            Clear everything
          </Button>
        ) : null}
      </div>
    );

  return (
    <OnboardingFrame
      step={1}
      width="wide"
      title={title}
      subtitle={subtitle}
      panel={<LookedPanel lines={looked} lookup={lookup} skipped={skipped} onSkip={onSkipLookup} />}
      panelSide="left"
      peek={{
        label: "Where we looked",
        line:
          lookup === "loading"
            ? "Looking now"
            : lookup === "down"
              ? "The lookup did not finish"
              : lookedLine(foundLines),
      }}
      footer={
        <SetupFooter
          note={
            blank
              ? "Only your name is needed here. The rest is optional."
              : "Only you can see this. Remove anything that is not you."
          }
          extra={
            clearable ? (
              <Button variant="ghost" size="lg" onClick={clear}>
                Clear everything
              </Button>
            ) : null
          }
          label={blank ? "Continue" : "Looks right, continue"}
          disabled={!hasFullName(draft.name)}
          onNext={onNext}
        />
      }
    >
      {card}
      {lookup === "loading" && onSkipLookup ? (
        <Button
          variant="quiet"
          size="md"
          className="mt-3 justify-self-start lg:hidden"
          onClick={onSkipLookup}
        >
          Skip the lookup
        </Button>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      {lookup === "down" ? (
        <Notice tone="neutral" boxed className="mt-4">
          Nothing was lost. Add your name and choose Continue, add a link, or{" "}
          <button type="button" className="underline" onClick={onRetry}>
            try the lookup again
          </button>
          .
        </Notice>
      ) : null}
      {error ? (
        <Notice boxed className="mt-4">
          {error}
        </Notice>
      ) : null}
    </OnboardingFrame>
  );
}
