"use client";

import { useState } from "react";

import { EditGoalForm } from "@/components/composed/journeys/EditGoalForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { activeGoals, statusOf, type GoalCheck } from "@/lib/journeys/goals";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/** Runs a change that closes the dialog, waits for the API, and keeps its answer when it refuses,
 * so nothing fails silently. */
function useGoalChange(onDone: () => void) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const run = async (work: () => Promise<GoalCheck>) => {
    setBusy(true);
    setProblem(null);
    const result = await work();
    setBusy(false);
    if (result.ok) onDone();
    else setProblem(result.message);
  };
  const notice = problem ? (
    <Notice tone="error" boxed className="mt-4">
      {problem}
    </Notice>
  ) : null;
  return { busy, run, notice };
}

/** Where the person goes once `goal` is no longer active. */
function whereNext(goals: Goal[], goal: Goal): string {
  const next = activeGoals(goals).find((g) => g.id !== goal.id);
  return next
    ? `You will go to \u201c${next.text}\u201d.`
    : "You will have no active pipeline, and can add a new one right after.";
}

/** Edit the goal that is open, or mark it done, from the sidebar. */
export function GoalDialog({
  goal,
  onClose,
  onChanged,
}: {
  goal: Goal;
  onClose: () => void;
  /** Called after a change that moves the person elsewhere: new work to watch, or the goal is
   * finished. */
  onChanged: () => void;
}) {
  const { goals, finish } = useGoals();
  const { busy, run, notice } = useGoalChange(onChanged);

  return (
    <Modal open onClose={onClose} title="Edit this pipeline">
      <EditGoalForm
        goal={goal}
        onSaved={onClose}
        onStarted={onChanged}
        onCancel={onClose}
        footer={
          statusOf(goal) === "active" ? (
            <>
              {notice}
              <div className="mt-6 grid gap-3 border-t border-line pt-5">
                <p className="text-xs text-ink-muted">
                  Mark done keeps everything the pipeline found. {whereNext(goals, goal)}
                </p>
                <div>
                  <Button
                    size="sm"
                    variant="quiet"
                    loading={busy}
                    onClick={() => void run(() => finish(goal.id))}
                  >
                    Mark done
                  </Button>
                </div>
              </div>
            </>
          ) : null
        }
      />
    </Modal>
  );
}

/** Asks before the goal that is open is deleted from the sidebar. */
export function DeleteGoalDialog({
  goal,
  onClose,
  onDeleted,
}: {
  goal: Goal;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { goals, deleteGoal } = useGoals();
  const { busy, run, notice } = useGoalChange(onDeleted);

  return (
    <Modal open onClose={onClose} title="Delete this pipeline?">
      <p className="text-sm font-sans-semibold text-ink">{goal.text}</p>
      <p className="mt-2 text-sm text-ink">
        The people, messages and searches it found are deleted with it, and its scheduled emails are
        not sent. This cannot be undone. {whereNext(goals, goal)}
      </p>
      <p className="mt-2 text-sm text-ink-muted">To keep what it found, pause it instead.</p>
      {notice}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button loading={busy} onClick={() => void run(() => deleteGoal(goal.id))}>
          Delete for good
        </Button>
        <Button variant="ghost" disabled={busy} onClick={onClose}>
          Keep it
        </Button>
      </div>
    </Modal>
  );
}
