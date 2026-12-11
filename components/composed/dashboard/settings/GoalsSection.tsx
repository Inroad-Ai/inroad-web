"use client";

import { useState } from "react";

import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import {
  activeGoals,
  hasRoom,
  LIMIT_MESSAGE,
  MAX_ACTIVE_GOALS,
  statusOf,
  type GoalCheck,
} from "@/lib/journeys/goals";
import { JOURNEYS, suggestJourney } from "@/lib/journeys/suggest";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

const TONE: Record<ReturnType<typeof statusOf>, BadgeTone> = {
  active: "teal",
  paused: "neutral",
  done: "success",
};
const LABEL = { active: "Active", paused: "Paused", done: "Done" } as const;

function GoalRow({ goal }: { goal: Goal }) {
  const { editGoal, pause, resume, finish, reopen, remove } = useGoals();
  const status = statusOf(goal);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(goal.text);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState<GoalCheck | null>(null);

  function save(force = false) {
    // Re-read the path from the new words, and say so rather than switching silently.
    const journey = suggestJourney(text) === goal.journey ? goal.journey : suggestJourney(text);
    const result = editGoal(goal.id, text, journey, force);
    if (result.ok) {
      setEditing(false);
      setProblem(null);
    } else setProblem(result);
  }

  return (
    <li className="px-4 py-3.5">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          {editing ? (
            <Input
              aria-label="Goal"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setProblem(null);
              }}
            />
          ) : (
            <p className={`text-sm ${status === "done" ? "text-ink-muted" : "text-ink"}`}>
              {goal.text}
            </p>
          )}
          <p className="mt-1 text-xs text-ink-muted">{JOURNEYS[goal.journey].name}</p>
        </div>
        <Badge tone={TONE[status]} dot>
          {LABEL[status]}
        </Badge>
      </div>

      {problem && !problem.ok ? (
        <Notice boxed className="mt-3">
          {problem.message}
          {problem.reason === "similar" ? (
            <button
              type="button"
              className="ml-3 underline underline-offset-4"
              onClick={() => save(true)}
            >
              Save anyway
            </button>
          ) : null}
        </Notice>
      ) : null}

      {confirming ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-ink">
            Delete this goal? Saved companies, people and messages stay.
          </span>
          <Button size="xs" variant="quiet" onClick={() => remove(goal.id)}>
            Delete
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {editing ? (
            <>
              <Button size="xs" onClick={() => save()}>
                Save
              </Button>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setText(goal.text);
                  setProblem(null);
                }}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button size="xs" variant="quiet" onClick={() => setEditing(true)}>
                Edit
              </Button>
              {status === "active" ? (
                <Button size="xs" variant="quiet" onClick={() => pause(goal.id)}>
                  Pause
                </Button>
              ) : null}
              {status === "paused" ? (
                <Button
                  size="xs"
                  variant="quiet"
                  onClick={() => {
                    const r = resume(goal.id);
                    if (!r.ok) setProblem(r);
                  }}
                >
                  Resume
                </Button>
              ) : null}
              {status !== "done" ? (
                <Button size="xs" variant="quiet" onClick={() => finish(goal.id)}>
                  Mark done
                </Button>
              ) : (
                <Button
                  size="xs"
                  variant="quiet"
                  onClick={() => {
                    const r = reopen(goal.id);
                    if (!r.ok) setProblem(r);
                  }}
                >
                  Reopen
                </Button>
              )}
              <Button size="xs" variant="ghost" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            </>
          )}
        </div>
      )}
    </li>
  );
}

/** Every goal with its status. The profile and saved items are shared by all of them. */
export function GoalsSection() {
  const { goals } = useGoals();
  const [adding, setAdding] = useState(false);
  const full = !hasRoom(goals);

  return (
    <div>
      <p className="text-sm text-ink-muted">
        {activeGoals(goals).length} of {MAX_ACTIVE_GOALS} active. Pausing or finishing a goal frees
        a slot. Your profile and everything you saved are shared by all goals.
      </p>
      {goals.length === 0 ? (
        <p className="mt-4 text-sm text-ink">No goals yet. Add one to get a workspace for it.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-surface">
          {goals.map((g) => (
            <GoalRow key={g.id} goal={g} />
          ))}
        </ul>
      )}
      <div className="mt-4">
        {adding ? (
          <GoalForm
            title="New goal"
            intro="One sentence. We suggest a path, and you stay on this page."
            onAdded={() => setAdding(false)}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {full ? null : (
              <Button size="sm" onClick={() => setAdding(true)}>
                New goal
              </Button>
            )}
            {full ? <span className="text-xs text-ink-muted">{LIMIT_MESSAGE}</span> : null}
          </div>
        )}
      </div>
    </div>
  );
}
