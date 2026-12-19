"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { activeGoals, statusOf, type GoalCheck } from "@/lib/journeys/goals";
import { JOURNEYS } from "@/lib/journeys/suggest";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/** Rename, finish or delete the goal that is open, from the sidebar. Every change waits for the
 * API and shows its answer here, so nothing fails silently. */
export function GoalDialog({
  goal,
  onClose,
  onChanged,
}: {
  goal: Goal;
  onClose: () => void;
  /** Called after a change that moves the person elsewhere: finishing or deleting the goal. */
  onChanged: () => void;
}) {
  const { goals, renameGoal, finish, deleteGoal } = useGoals();
  const [text, setText] = useState(goal.text);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<GoalCheck | null>(null);
  const [confirming, setConfirming] = useState<"delete" | null>(null);

  const others = activeGoals(goals).filter((g) => g.id !== goal.id);
  const onlyOne = statusOf(goal) === "active" && others.length === 0;
  const next = others[0];

  const run = async (work: () => Promise<GoalCheck>, leaves: boolean) => {
    setBusy(true);
    setProblem(null);
    const result = await work();
    setBusy(false);
    if (!result.ok) return setProblem(result);
    if (leaves) onChanged();
    else onClose();
  };

  const where = next
    ? `You will go to \u201c${next.text}\u201d.`
    : "You will have no active goal, and can add a new one right after.";

  return (
    <Modal open onClose={onClose} title="This goal">
      <p className="text-sm text-ink-muted">{JOURNEYS[goal.journey].name}</p>

      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim() && text.trim() !== goal.text) {
            void run(() => renameGoal(goal.id, text), false);
          }
        }}
      >
        <Field label="Name" htmlFor="goal-name">
          <Input
            id="goal-name"
            value={text}
            maxLength={160}
            onChange={(event) => {
              setText(event.target.value);
              setProblem(null);
            }}
          />
        </Field>
        <div>
          <Button
            type="submit"
            size="sm"
            loading={busy && !confirming}
            disabled={busy || !text.trim() || text.trim() === goal.text}
          >
            Save name
          </Button>
        </div>
      </form>

      {problem && !problem.ok ? (
        <Notice tone="error" boxed className="mt-4">
          {problem.message}
        </Notice>
      ) : null}

      <div className="mt-6 border-t border-line pt-5">
        {confirming === "delete" ? (
          <div className="grid gap-3">
            <p className="text-sm text-ink">
              Delete this goal for good? The people, messages and searches it found are deleted with
              it. This cannot be undone. {where}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                loading={busy}
                onClick={() => void run(() => deleteGoal(goal.id), true)}
              >
                Delete for good
              </Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirming(null)}>
                Keep it
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {onlyOne ? (
              <p className="text-sm text-ink-muted">This is your only active goal. {where}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {statusOf(goal) === "active" ? (
                <Button
                  size="sm"
                  variant="quiet"
                  disabled={busy}
                  onClick={() => void run(() => finish(goal.id), true)}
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
              Mark done keeps everything the goal found. Delete removes it.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
