"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { GoalDialog } from "@/components/composed/dashboard/GoalDialog";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { FounderProgress } from "@/components/composed/journeys/founder/menu/FounderMenu";
import { MeetProgress } from "@/components/composed/journeys/people/MeetMenu";
import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { activeGoals, pathName, statusOf } from "@/lib/journeys/goals";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import type { Goal } from "@/lib/workspace/types";

/**
 * One row at the top of the rail that shows the current goal. It opens a short list: your other
 * goals, then add or manage. With no goal it simply asks for one. Pausing, finishing and deleting
 * live in Settings, so the menu stays about switching.
 */
export function GoalSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { id: userId } = useCurrentUser();
  const { goals, active, setActive, resume } = useGoals();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);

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

  const items: MenuItem[] = [
    ...activeGoals(goals).map((g) => ({
      key: g.id,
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
            label: <>Rename or remove this pipeline</>,
            onSelect: () => setEditing(true),
          },
        ]
      : []),
    ...(goals.length > 0
      ? [
          {
            key: "manage",
            label: <>Manage pipelines</>,
            onSelect: () => router.push("/settings#goals"),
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
      {editing && active ? (
        <GoalDialog
          goal={active}
          onClose={() => setEditing(false)}
          onChanged={() => {
            setEditing(false);
            goHome();
          }}
        />
      ) : null}
    </div>
  );
}
