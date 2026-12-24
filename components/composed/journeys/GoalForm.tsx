"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import {
  hasRoom,
  LIMIT_MESSAGE,
  MIN_GOAL_LENGTH,
  statusOf,
  type GoalCheck,
} from "@/lib/journeys/goals";
import { chooseJourney, useJourneyRecommendation } from "@/lib/journeys/recommend";
import { JOURNEYS, suggestJourney } from "@/lib/journeys/suggest";
import { useGoals } from "@/lib/workspace/goals";
import type { JourneyKey } from "@/lib/workspace/types";

/**
 * One sentence, the path we would use, and the checks that keep goals clean: no duplicates,
 * at most three active. Used wherever a goal is created, so every entry point behaves the same.
 */
export function GoalForm({
  title,
  intro,
  initial = "",
  submitLabel = "Add goal",
  extraActions,
  onCancel,
  onAdded,
  plain = false,
  industry,
}: {
  /** For an Explore goal: the industry it is about. The sentence stands in without one. */
  industry?: string;
  title: string;
  intro: string;
  /** Called after a goal is added or an existing one is opened, so the caller can close or refresh. */
  onAdded?: () => void;
  /** Drops the card frame and heading, for use inside a dialog that has its own. */
  plain?: boolean;
  initial?: string;
  submitLabel?: string;
  extraActions?: ReactNode;
  onCancel?: () => void;
}) {
  const { goals, addGoal, setActive, resume, reopen } = useGoals();
  const [text, setText] = useState(initial);
  const [picked, setPicked] = useState<JourneyKey | null>(null);
  const [problem, setProblem] = useState<GoalCheck | null>(null);
  const [busy, setBusy] = useState(false);

  const trimmed = text.trim();
  const recommendation = useJourneyRecommendation(trimmed);
  const suggestion = trimmed
    ? chooseJourney(picked, recommendation, suggestJourney(trimmed))
    : null;
  const full = !hasRoom(goals);
  // The recommender's own name for a goal on a new path, such as "Freelance clients".
  const label =
    !picked && recommendation.status === "ready" && suggestion === "general"
      ? (recommendation.label ?? "")
      : "";

  async function submit(force = false) {
    if (!suggestion) return;
    setBusy(true);
    const read =
      !picked && recommendation.status === "ready" && recommendation.journey === suggestion
        ? recommendation.details
        : undefined;
    // An Explore goal made from an industry page names that industry; the sentence stands in otherwise.
    const result = await addGoal(trimmed, suggestion, force, {
      ...read,
      kind: label,
      ...(industry ? { industry } : {}),
    });
    setBusy(false);
    if (result.ok) {
      setText("");
      setPicked(null);
      setProblem(null);
      onAdded?.();
      return;
    }
    setProblem(result);
  }

  function openExisting() {
    if (!problem || problem.ok || !("existing" in problem)) return;
    const status = statusOf(problem.existing);
    if (status === "paused") {
      const r = resume(problem.existing.id);
      if (!r.ok) return setProblem(r);
    }
    if (status === "done") {
      const r = reopen(problem.existing.id);
      if (!r.ok) return setProblem(r);
    }
    setActive(problem.existing.id);
    setProblem(null);
    onAdded?.();
  }

  const existingStatus =
    problem && !problem.ok && "existing" in problem ? statusOf(problem.existing) : null;
  const openLabel =
    existingStatus === "paused" ? "Resume it" : existingStatus === "done" ? "Reopen it" : "Open it";

  return (
    <section
      className={plain ? "" : "mb-8 rounded-md border border-line-strong bg-surface p-5"}
      aria-label={title}
    >
      {plain ? null : <h2 className="font-serif text-xl text-ink">{title}</h2>}
      <p className={plain ? "text-sm text-ink-muted" : "mt-1 text-sm text-ink-muted"}>{intro}</p>
      <div className="mt-4">
        <Field label="What do you want to do?" htmlFor="goal-text">
          <Textarea
            id="goal-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setProblem(null);
            }}
            placeholder="For example: find a backend role at a climate company"
          />
        </Field>
      </div>

      {!picked && recommendation.status === "thinking" ? (
        <p role="status" className="mt-4 text-sm text-ink-muted">
          Reading what you wrote.
        </p>
      ) : null}
      {!picked && recommendation.status === "unclear" ? (
        <div className="mt-4">
          <p role="status" className="text-sm text-ink-muted">
            {recommendation.reason} Or pick the path yourself:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(JOURNEYS) as JourneyKey[]).map((j) => (
              <Button key={j} size="xs" variant="quiet" onClick={() => setPicked(j)}>
                {JOURNEYS[j].name}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
      {suggestion ? (
        <div className="mt-4">
          <p className="text-sm text-ink">
            {label ? (
              <>
                This looks like: <b>{label}</b>. {JOURNEYS[suggestion].blurb}
              </>
            ) : (
              <>
                We would treat this as <b>{JOURNEYS[suggestion].name}</b>.{" "}
                {JOURNEYS[suggestion].blurb}
              </>
            )}
          </p>
          {!picked && recommendation.status === "ready" ? (
            <p className="mt-1 text-sm text-ink-muted">{recommendation.reason}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-3">
            {(Object.keys(JOURNEYS) as JourneyKey[])
              .filter((j) => j !== suggestion)
              .map((j) => (
                <button
                  key={j}
                  type="button"
                  className="text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                  onClick={() => setPicked(j)}
                >
                  Use {JOURNEYS[j].name} instead
                </button>
              ))}
          </div>
        </div>
      ) : null}

      {full ? (
        <Notice tone="neutral" boxed className="mt-4">
          {LIMIT_MESSAGE}
        </Notice>
      ) : null}

      {problem && !problem.ok ? (
        <Notice boxed className="mt-4">
          <span>{problem.message}</span>
          {"existing" in problem ? (
            <span className="ml-3 inline-flex gap-3">
              <button type="button" className="underline underline-offset-4" onClick={openExisting}>
                {problem.reason === "similar" ? "Open that one" : openLabel}
              </button>
              {problem.reason === "similar" ? (
                <button
                  type="button"
                  className="underline underline-offset-4"
                  onClick={() => void submit(true)}
                >
                  Add anyway
                </button>
              ) : null}
            </span>
          ) : null}
        </Notice>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          loading={busy}
          disabled={!suggestion || full || trimmed.length < MIN_GOAL_LENGTH}
          onClick={() => void submit()}
        >
          {submitLabel}
        </Button>
        {extraActions}
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </section>
  );
}
