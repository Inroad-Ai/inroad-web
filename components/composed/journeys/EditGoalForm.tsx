"use client";

import dynamic from "next/dynamic";
import { useId, useState, type ReactNode } from "react";

import { RunningChoice } from "@/components/composed/journeys/people/RunningChoice";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import {
  actionError,
  runningMeetSearch,
  searchAgainWith,
  stopThenSearch,
} from "@/lib/data/meet-people";
import { intentFrom, type MeetIntent } from "@/lib/data/meet-people-view";
import { editedJourney, planEdit } from "@/lib/journeys/edit-goal";
import {
  checkGoal,
  hasRoom,
  LIMIT_MESSAGE,
  MIN_GOAL_LENGTH,
  pathName,
  starterTitle,
  statusOf,
  type GoalCheck,
} from "@/lib/journeys/goals";
import { useJourneyRecommendation } from "@/lib/journeys/recommend";
import { researchStore } from "@/lib/journeys/research-store";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal, JourneyKey } from "@/lib/workspace/types";

import { EditOutcome } from "./EditOutcome";
import { JourneyPick } from "./JourneyPick";

const loading = () => <ListSkeleton label="Opening the next question" rows={2} />;
const ConfirmProducts = dynamic(
  () => import("./founder/launch/ConfirmProducts").then((step) => step.ConfirmProducts),
  { loading },
);
const ConfirmBuyers = dynamic(
  () => import("./founder/launch/ConfirmBuyers").then((step) => step.ConfirmBuyers),
  { loading },
);

type Step =
  | { kind: "words" }
  /** `into`: the product joins this pipeline. Without it a new one is made for it. */
  | { kind: "products"; into?: string; force: boolean }
  | { kind: "buyers" }
  | { kind: "running"; run: MeetPeopleRun; intent: MeetIntent };

/**
 * Changes a goal the way one is added: the sentence, the path it points to, then the work that
 * follows from it. Used by the sidebar and by Settings, so both do the same thing.
 */
export function EditGoalForm({
  goal,
  onSaved,
  onStarted,
  onCancel,
  footer,
}: {
  goal: Goal;
  /** Saved with nothing new to watch. */
  onSaved: () => void;
  /** New work started, or a new pipeline opened: Home shows it. */
  onStarted: () => void;
  onCancel?: () => void;
  /** Other things to do with this goal. Hidden once the next question is open. */
  footer?: ReactNode;
}) {
  const fieldId = useId();
  const { goals, addGoal, updateGoal, setActive } = useGoals();
  const [text, setText] = useState(goal.text);
  const [picked, setPicked] = useState<JourneyKey | null>(null);
  const [problem, setProblem] = useState<GoalCheck | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<Step>({ kind: "words" });

  const trimmed = text.trim();
  const changed = trimmed !== goal.text;
  const recommendation = useJourneyRecommendation(changed ? trimmed : "");
  const journey = editedJourney(goal, text, picked, recommendation);
  const details =
    recommendation.status === "ready" && recommendation.journey === journey
      ? recommendation.details
      : undefined;
  const plan = journey ? planEdit(goal, trimmed, journey, details) : null;
  const active = statusOf(goal) === "active";
  const full = plan?.kind === "replace" && !active && !hasRoom(goals);

  const open = () => {
    setActive(goal.id);
    onStarted();
  };

  /** Runs one piece of work and shows what went wrong, if anything did. */
  async function run(work: () => Promise<GoalCheck>, then: () => void) {
    setBusy(true);
    setFailure(null);
    setProblem(null);
    try {
      const result = await work();
      if (result.ok) then();
      else setProblem(result);
    } catch (caught) {
      setFailure(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function searchPeople(wanted: Record<string, unknown>, force: boolean) {
    const check = checkGoal(trimmed, goals, goal.id);
    if (!check.ok && !(check.reason === "similar" && force)) return setProblem(check);
    const intent = { ...intentFrom(goal.intent), ...wanted };
    await run(
      async () => {
        const going = await runningMeetSearch(goal.id);
        // Only one search can run, so the person says what happens to it before anything is saved.
        if (going) setStep({ kind: "running", run: going, intent });
        else {
          await searchAgainWith(goal.id, intent);
          open();
        }
        return { ok: true };
      },
      () => undefined,
    );
  }

  async function save(force = false) {
    if (!journey || !plan || plan.kind === "none") return;
    if (plan.kind === "replace") {
      if (journey !== "founder") {
        return run(() => addGoal(trimmed, journey, force, details, true, goal), onStarted);
      }
      const check = checkGoal(trimmed, goals, goal.id);
      if (!check.ok && !(check.reason === "similar" && force)) return setProblem(check);
      setProblem(null);
      return setStep({ kind: "products", force });
    }
    if (plan.kind === "search") {
      if (active && journey === "meet_people") return searchPeople(plan.intent, force);
      return run(
        () => updateGoal(goal.id, starterTitle(journey, trimmed), force, plan.intent),
        () => {
          if (!active) return onSaved();
          // A screen that already shows this research would not look again by itself.
          void researchStore(goal.id).read();
          open();
        },
      );
    }
    return run(
      () => updateGoal(goal.id, trimmed, force),
      () => {
        if (!active || plan.kind === "rename") return onSaved();
        if (plan.kind === "products") setStep({ kind: "products", into: goal.id, force });
        else setStep({ kind: "buyers" });
      },
    );
  }

  if (step.kind === "products") {
    return (
      <ConfirmProducts
        text={trimmed}
        force={step.force}
        into={step.into}
        replacing={step.into ? undefined : goal}
        backLabel={step.into ? "Not now" : "Back to editing"}
        onBack={step.into ? onSaved : () => setStep({ kind: "words" })}
        onStarted={onStarted}
      />
    );
  }
  if (step.kind === "buyers") {
    return <ConfirmBuyers goalId={goal.id} text={trimmed} onSkip={onSaved} onStarted={open} />;
  }
  if (step.kind === "running") {
    const { run: going, intent } = step;
    return (
      <div className="grid gap-4">
        <RunningChoice
          running={going}
          busy={busy}
          onStop={(keep) =>
            void run(async () => {
              await stopThenSearch(goal.id, going.run_id, keep, intent);
              return { ok: true };
            }, open)
          }
          onWait={onCancel ?? onSaved}
        />
        {failure ? <Notice boxed>{failure}</Notice> : null}
      </div>
    );
  }

  const asks = plan?.kind === "products" || plan?.kind === "buyers";
  const label =
    plan?.kind === "replace" && journey === "founder"
      ? "Continue" // Nothing is saved until the website is confirmed.
      : active && asks
        ? "Save and continue"
        : active && plan?.kind === "search"
          ? "Save and search"
          : "Save";
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Field label="What do you want to do?" htmlFor={fieldId}>
          <Textarea
            id={fieldId}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setPicked(null);
              setProblem(null);
              setFailure(null);
            }}
          />
        </Field>
        <JourneyPick
          suggestion={journey}
          recommendation={recommendation}
          picked={picked}
          onPick={setPicked}
          keeps={{ journey: goal.journey, name: pathName(goal) }}
        />
        {plan && journey ? (
          <EditOutcome goal={goal} plan={plan} journey={journey} active={active} />
        ) : null}
        {full ? (
          <Notice tone="neutral" boxed className="mt-4">
            {LIMIT_MESSAGE}
          </Notice>
        ) : null}
        {problem && !problem.ok ? (
          <Notice boxed className="mt-4">
            {problem.message}
            {problem.reason === "similar" ? (
              <button
                type="button"
                className="ml-3 underline underline-offset-4"
                onClick={() => void save(true)}
              >
                Save anyway
              </button>
            ) : null}
          </Notice>
        ) : null}
        {failure ? (
          <Notice boxed className="mt-4">
            {failure}
          </Notice>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="submit"
            loading={busy}
            disabled={!plan || plan.kind === "none" || full || trimmed.length < MIN_GOAL_LENGTH}
          >
            {label}
          </Button>
          {onCancel ? (
            <Button variant="ghost" disabled={busy} onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
      {footer}
    </>
  );
}
