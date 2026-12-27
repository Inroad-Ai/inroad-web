"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import type { OnboardingDraft, PrefillRow } from "@/lib/api-client/pending-paths";
import { hasFullName, splitFullName } from "@/lib/onboarding/confirm";
import { greeting, headline, type Job, type LookupState } from "@/lib/onboarding/greeting";
import { lookedLine, lookedSources, type ResumeShape } from "@/lib/onboarding/summary";

import { FactTiles } from "./FactTiles";
import { LookedPanel } from "./LookedPanel";
import { NameHeader } from "./NameHeader";
import { OnboardingFrame } from "./OnboardingFrame";
import { OwnLink } from "./OwnLink";
import { describedBy, Question } from "./Question";
import { SetupFooter } from "./SetupFooter";

export type { LookupState };

const ABOUT_HINT = "This fills the next screens for you.";

/** Step 1, About you: what is public about the person, to check and fix. */
export function StepFound({
  lookup,
  draft,
  token,
  error,
  resume,
  jobs = [],
  resumeBox,
  onChange,
  onRetry,
  onAbout,
  onWrite,
  onNext,
}: {
  lookup: LookupState;
  draft: OnboardingDraft;
  token: string | null;
  error: string | null;
  /** What the resume holds, for the panel. */
  resume?: ResumeShape | null;
  /** Jobs from the resume, for the title. */
  jobs?: readonly Job[];
  /** The resume box or the story read from it. */
  resumeBox: ReactNode;
  onChange: (rows: PrefillRow[], name: string | null) => void;
  onRetry: () => void;
  /** Fills "who you are" from a pasted page, only when nothing is written yet. */
  onAbout: (about: string) => void;
  /** What they typed as their one line. */
  onWrite: (about: string) => void;
  onNext: () => void;
}) {
  const [first] = splitFullName(draft.name);
  const { title, subtitle } = greeting({ lookup, firstName: first, jobs });
  const looked = lookedSources(draft.rows, resume);
  const bio = draft.about.trim();
  const clear = () => onChange([], null);

  const card =
    lookup === "loading" ? (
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
        {lookup === "nothing" && draft.rows.length === 0 ? (
          <div className="grid gap-5">
            <Question id="one-line" label="What do you do, in one line?" hint={ABOUT_HINT}>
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
              label="Or paste a link about you"
              hint="LinkedIn, GitHub, YouTube, X or your website."
              rows={draft.rows}
              name={draft.name}
              token={token}
              onChange={onChange}
              onAbout={onAbout}
            />
          </div>
        ) : (
          <>
            <FactTiles rows={draft.rows} onChange={(rows) => onChange(rows, draft.name)} />
            {bio ? (
              <figure className="rounded-card bg-accent-subtle px-3 py-2 sm:px-4">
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
              hint="GitHub, YouTube, X, Threads or your website."
              rows={draft.rows}
              name={draft.name}
              token={token}
              onChange={onChange}
              onAbout={onAbout}
            />
          </>
        )}
        {resumeBox}
        <Button variant="ghost" size="md" className="justify-self-start sm:hidden" onClick={clear}>
          Clear everything
        </Button>
      </div>
    );

  return (
    <OnboardingFrame
      step={1}
      width="wide"
      title={title}
      subtitle={subtitle}
      panel={<LookedPanel looked={looked} lookup={lookup} />}
      panelSide="left"
      peek={{
        label: "Where we looked",
        line: lookup === "loading" ? "Looking now" : lookedLine(looked),
      }}
      footer={
        <SetupFooter
          note="Only you can see this. Remove anything that is not you."
          extra={
            <Button variant="ghost" size="lg" onClick={clear}>
              Clear everything
            </Button>
          }
          label="Looks right, continue"
          disabled={!hasFullName(draft.name)}
          onNext={onNext}
        />
      }
    >
      {card}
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
