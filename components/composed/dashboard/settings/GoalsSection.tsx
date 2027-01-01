"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { MoveArrow, moveLabel } from "@/components/composed/dashboard/MoveArrow";
import { EditGoalForm } from "@/components/composed/journeys/EditGoalForm";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import {
  activeGoals,
  hasRoom,
  LIMIT_MESSAGE,
  MAX_ACTIVE_GOALS,
  moveGoal,
  statusOf,
  pathName,
  type GoalCheck,
} from "@/lib/journeys/goals";
import { useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

const TONE: Record<ReturnType<typeof statusOf>, BadgeTone> = {
  active: "teal",
  paused: "neutral",
  done: "success",
};
const LABEL = { active: "Active", paused: "Paused", done: "Done" } as const;

function GoalRow({
  goal,
  index,
  count,
  onMove,
  onDropAt,
  onStarted,
}: {
  goal: Goal;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onDropAt: (to: number) => void;
  /** An edit started new work, which Home shows. */
  onStarted: () => void;
}) {
  const { pause, resume, finish, reopen, deleteGoal } = useGoals();
  const status = statusOf(goal);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState<GoalCheck | null>(null);

  return (
    <li
      className="px-4 py-3.5"
      draggable={!editing}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", String(index))}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onDropAt(index);
      }}
    >
      <div className="flex flex-wrap items-start gap-3">
        <span className="mt-0.5 cursor-grab text-xs text-ink-muted" aria-hidden>
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-sm ${status === "done" ? "text-ink-muted" : "text-ink"}`}>
            {goal.text}
          </p>
          <p className="mt-1 text-xs text-ink-muted">{pathName(goal)}</p>
        </div>
        <Badge tone={TONE[status]} dot>
          {LABEL[status]}
        </Badge>
        {count > 1 ? (
          <div className="-my-1 flex">
            {([-1, 1] as const).map((by) => {
              const label = moveLabel(goal.text, by);
              const end = by < 0 ? index === 0 : index === count - 1;
              return (
                <Button
                  key={by}
                  size="xs"
                  variant="ghost"
                  className="touch:min-w-11 aria-disabled:pointer-events-none aria-disabled:opacity-30"
                  icon={<MoveArrow by={by} />}
                  aria-label={label}
                  title={label}
                  // Not `disabled`: that would drop the keyboard's place in the list.
                  aria-disabled={end || undefined}
                  onClick={() => {
                    if (!end) onMove(index, index + by);
                  }}
                />
              );
            })}
          </div>
        ) : null}
      </div>

      {problem && !problem.ok ? (
        <Notice boxed className="mt-3">
          {problem.message}
        </Notice>
      ) : null}

      {editing ? (
        <div className="mt-4">
          <EditGoalForm
            goal={goal}
            onSaved={() => setEditing(false)}
            onStarted={onStarted}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : confirming ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-ink">
            Delete this pipeline for good? The people, companies and messages it found go with it.
            Mark it done instead to keep them.
          </span>
          <Button
            size="xs"
            variant="quiet"
            onClick={async () => {
              const result = await deleteGoal(goal.id);
              if (!result.ok) setProblem(result);
            }}
          >
            Delete for good
          </Button>
          <Button size="xs" variant="ghost" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="xs"
            variant="quiet"
            onClick={() => {
              setProblem(null);
              setEditing(true);
            }}
          >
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
        </div>
      )}
    </li>
  );
}

/** Every goal with its status. The profile and saved items are shared by all of them. */
export function GoalsSection() {
  const router = useRouter();
  const goHome = () => router.push("/overview");
  const { goals, reorder } = useGoals();
  const [adding, setAdding] = useState(false);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const ids = goals.map((g) => g.id);
  const move = async (from: number, to: number) => {
    const next = moveGoal(ids, from, to);
    if (next === ids) return;
    setProblem(null);
    const result = await reorder(next);
    if (!result.ok) setProblem(result.message);
  };
  const full = !hasRoom(goals);

  return (
    <div>
      <p className="text-sm text-ink-muted">
        {activeGoals(goals).length} of {MAX_ACTIVE_GOALS} active. Pausing or finishing a pipeline
        frees a slot, and its scheduled emails wait. Once you reopen it, late ones go out after 10
        minutes. Your profile and everything you saved are shared by all pipelines. Drag or use the
        arrows to reorder: the top pipeline gets the most of the daily work.
      </p>
      {problem ? (
        <Notice boxed className="mt-4">
          {problem}
        </Notice>
      ) : null}
      {goals.length === 0 ? (
        <p className="mt-4 text-sm text-ink">
          No pipelines yet. Add one to get a workspace for it.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-surface">
          {goals.map((g, i) => (
            <div key={g.id} onDragStart={() => setDragFrom(i)} onDragEnd={() => setDragFrom(null)}>
              <GoalRow
                goal={g}
                index={i}
                count={goals.length}
                onMove={move}
                onDropAt={(to) => {
                  if (dragFrom !== null) move(dragFrom, to);
                  setDragFrom(null);
                }}
                onStarted={goHome}
              />
            </div>
          ))}
        </ul>
      )}
      <div className="mt-4">
        {adding ? (
          <GoalForm
            title="New pipeline"
            intro="One sentence. We suggest a pipeline, start it, and show it on Home."
            onAdded={goHome}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {full ? null : (
              <Button size="sm" onClick={() => setAdding(true)}>
                New pipeline
              </Button>
            )}
            {full ? <span className="text-xs text-ink-muted">{LIMIT_MESSAGE}</span> : null}
          </div>
        )}
      </div>
    </div>
  );
}
