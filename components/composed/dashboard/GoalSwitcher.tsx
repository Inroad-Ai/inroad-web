"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { DeleteGoalDialog, GoalDialog } from "@/components/composed/dashboard/GoalDialog";
import { MoveArrow, moveLabel, type MoveBy } from "@/components/composed/dashboard/MoveArrow";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { FounderProgress } from "@/components/composed/journeys/founder/menu/FounderMenu";
import { MeetProgress } from "@/components/composed/journeys/people/MeetMenu";
import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem, type MenuItemAction } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { activeGoals, moveActive, pathName, statusOf } from "@/lib/journeys/goals";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/**
 * One row at the top of the rail that shows the current goal. It opens a short list: your goals,
 * with arrows that change their order, then add one, or edit, pause or delete the one that is
 * open. With no goal it simply asks for one. Settings lists every goal, finished ones too.
 */
export function GoalSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { id: userId } = useCurrentUser();
  const { goals, active, setActive, pause, resume, reorder } = useGoals();
  const [creating, setCreating] = useState(false);
  // The goal as it was when its dialog opened: replacing it makes another one the open goal.
  const [editing, setEditing] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  // Until the signed-in user is read, hold the space rather than flash an empty state.
  const goHome = () => {
    router.push("/overview");
    onNavigate?.();
  };

  if (userId === "anon") return <div className="goalsw" aria-hidden style={{ minHeight: 52 }} />;

  // Meet people shows how many are met where the others show the goal's words.
  const meet = active?.journey === "meet_people" ? active : null;
  const founder = active?.journey === "founder";
  const paused = goals.filter((g) => statusOf(g) === "paused");

  async function pauseActive(id: string) {
    setProblem(null);
    const result = await pause(id);
    if (result.ok) goHome();
    else setProblem(result.message);
  }
  async function move(ids: string[]) {
    setProblem(null);
    const result = await reorder(ids);
    if (!result.ok) setProblem(result.message);
  }
  const moveArrow = (goal: Goal, by: MoveBy): MenuItemAction => {
    const ids = moveActive(goals, goal.id, by);
    return {
      key: by < 0 ? "up" : "down",
      label: moveLabel(goal.text, by),
      icon: <MoveArrow by={by} />,
      disabled: ids === null,
      onSelect: () => {
        if (ids) void move(ids);
      },
    };
  };

  const row = (goal: Goal, name: string, on: boolean) => (
    <>
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-sm bg-accent-subtle text-accent">
        <Ic n={JOURNEY_CONFIG[goal.journey].icon} size="s" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-sans-medium">{name}</span>
        <span className="block truncate text-xs text-ink-muted">{goal.text}</span>
      </span>
      {on ? <Ic n="check" size="s" /> : null}
    </>
  );

  const open = activeGoals(goals);
  const items: MenuItem[] = [
    ...open.map((g) => ({
      key: g.id,
      actions: open.length > 1 ? [moveArrow(g, -1), moveArrow(g, 1)] : undefined,
      label: row(g, pathName(g), g.id === active?.id),
      onSelect: () => {
        if (g.id === active?.id) return;
        setActive(g.id);
        goHome();
      },
    })),
    ...paused.map((g) => ({
      key: `resume-${g.id}`,
      label: row(g, `Resume: ${pathName(g)}`, false),
      onSelect: () => {
        const result = resume(g.id);
        if (result.ok) {
          setActive(g.id);
          goHome();
        }
      },
    })),
    { key: "new", label: <>Add a pipeline</>, onSelect: () => setCreating(true) },
    ...(active
      ? [
          {
            key: "edit",
            label: <>Edit this pipeline</>,
            onSelect: () => setEditing(active),
          },
          {
            key: "pause",
            label: <>Pause this pipeline</>,
            onSelect: () => void pauseActive(active.id),
          },
          {
            key: "delete",
            label: <>Delete this pipeline</>,
            onSelect: () => setDeleting(active),
          },
        ]
      : []),
    ...(goals.length > 0
      ? [
          {
            key: "manage",
            label: <>Manage pipelines</>,
            onSelect: () => router.push("/settings#pipelines"),
          },
        ]
      : []),
  ];

  return (
    <div className="goalsw">
      {goals.length === 0 ? (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center gap-2 rounded-md border border-dashed border-line-strong px-3 py-2 text-left text-sm text-ink hover:border-ink-faint"
        >
          <Ic n="plus" size="s" />
          Add a pipeline
        </button>
      ) : (
        <Menu
          block
          label="Switch pipeline"
          align="left"
          items={items}
          triggerClassName={`flex w-full items-center gap-2.5 rounded-card bg-gradient-to-br from-accent to-accent-hover p-3 text-left text-on-ink shadow-pop ${meet || founder ? "flex-wrap" : ""}`}
          trigger={
            <>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-on-ink/20">
                <Ic n={active ? JOURNEY_CONFIG[active.journey].icon : "plus"} size="s" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs">Pipeline</span>
                <span className="block truncate font-sans-semibold">
                  {active ? pathName(active) : "No active pipeline"}
                </span>
                {active && !meet && !founder ? (
                  <span className="block truncate text-xs">{active.text}</span>
                ) : null}
              </span>
              <Ic n="chevd" size="s" />
              {meet ? <MeetProgress goalId={meet.id} /> : null}
              {founder ? <FounderProgress /> : null}
            </>
          }
        />
      )}
      {problem ? (
        <Notice boxed size="xs" className="mt-2">
          {problem}
        </Notice>
      ) : null}
      <Modal open={creating} onClose={() => setCreating(false)} title="Add a pipeline">
        <GoalForm
          plain
          title="Add a pipeline"
          intro="One sentence. We suggest one of four pipelines and open it for you."
          submitLabel="Add pipeline"
          onAdded={() => {
            setCreating(false);
            goHome();
          }}
          onCancel={() => setCreating(false)}
        />
      </Modal>
      {editing ? (
        <GoalDialog
          goal={editing}
          onClose={() => setEditing(null)}
          onChanged={() => {
            setEditing(null);
            goHome();
          }}
        />
      ) : null}
      {deleting ? (
        <DeleteGoalDialog
          goal={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null);
            goHome();
          }}
        />
      ) : null}
    </div>
  );
}
