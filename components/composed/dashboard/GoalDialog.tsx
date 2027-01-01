"use client";

import { useState } from "react";

import { EditGoalForm } from "@/components/composed/journeys/EditGoalForm";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { activeGoals, statusOf, type GoalCheck } from "@/lib/journeys/goals";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/** Edit, finish or delete the goal that is open, from the sidebar. Every change waits for the
 * API and shows its answer here, so nothing fails silently. */
export function GoalDialog({
  goal,
  onClose,
  onChanged,
}: {
  goal: Goal;
  onClose: () => void;
  /** Called after a change that moves the person elsewhere: new work to watch, or the goal is
   * finished or deleted. */
  onChanged: () => void;
}) {
  const { goals, finish, deleteGoal } = useGoals();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<GoalCheck | null>(null);
  const [confirming, setConfirming] = useState<"delete" | null>(null);

  const others = activeGoals(goals).filter((g) => g.id !== goal.id);
  const onlyOne = statusOf(goal) === "active" && others.length === 0;
  const next = others[0];

  const run = async (work: () => Promise<GoalCheck>) => {
    setBusy(true);
    setProblem(null);
    const result = await work();
    setBusy(false);
    if (!result.ok) return setProblem(result);
    onChanged();
  };

  const where = next
    ? `You will go to \u201c${next.text}\u201d.`
    : "You will have no active pipeline, and can add a new one right after.";

  return (
    <Modal open onClose={onClose} title="Edit this pipeline">
      <EditGoalForm
        goal={goal}
        onSaved={onClose}
        onStarted={onChanged}
        onCancel={onClose}
        footer={
          <>
            {problem && !problem.ok ? (
              <Notice tone="error" boxed className="mt-4">
                {problem.message}
              </Notice>
            ) : null}
            <div className="mt-6 border-t border-line pt-5">
              {confirming === "delete" ? (
                <div className="grid gap-3">
                  <p className="text-sm text-ink">
                    Delete this pipeline for good? The people, messages and searches it found are
                    deleted with it. This cannot be undone. {where}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      loading={busy}
                      onClick={() => void run(() => deleteGoal(goal.id))}
                    >
                      Delete for good
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => setConfirming(null)}
                    >
                      Keep it
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-3">
                  {onlyOne ? (
                    <p className="text-sm text-ink-muted">
                      This is your only active pipeline. {where}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    {statusOf(goal) === "active" ? (
                      <Button
                        size="sm"
                        variant="quiet"
                        disabled={busy}
                        onClick={() => void run(() => finish(goal.id))}
                      >
                        Mark done
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => setConfirming("delete")}
                    >
                      Delete
                    </Button>
                  </div>
                  <p className="text-xs text-ink-muted">
                    Mark done keeps everything the pipeline found. Delete removes it.
                  </p>
                </div>
              )}
            </div>
          </>
        }
      />
    </Modal>
  );
}
