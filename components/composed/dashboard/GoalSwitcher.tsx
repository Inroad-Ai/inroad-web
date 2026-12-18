"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { GoalDialog } from "@/components/composed/dashboard/GoalDialog";
import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { Ic } from "@/components/ui/kit";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { activeGoals, statusOf } from "@/lib/journeys/goals";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";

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

  const paused = goals.filter((g) => statusOf(g) === "paused");

  const items: MenuItem[] = [
    ...activeGoals(goals).map((g) => ({
      key: g.id,
      label: (
        <>
          <span className="w-4 shrink-0">
            {g.id === active?.id ? <Ic n="check" size="s" /> : null}
          </span>
          <span className="min-w-0 flex-1 truncate">{g.text}</span>
        </>
      ),
      onSelect: () => {
        if (g.id === active?.id) return;
        setActive(g.id);
        goHome();
      },
    })),
    ...paused.map((g) => ({
      key: `resume-${g.id}`,
      label: (
        <>
          <span className="w-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-ink-muted">Resume: {g.text}</span>
        </>
      ),
      onSelect: () => {
        const result = resume(g.id);
        if (result.ok) {
          setActive(g.id);
          goHome();
        }
      },
    })),
    { key: "new", label: <>Add a goal</>, onSelect: () => setCreating(true) },
    ...(active
      ? [{ key: "edit", label: <>Rename or remove this goal</>, onSelect: () => setEditing(true) }]
      : []),
    ...(goals.length > 0
      ? [
          {
            key: "manage",
            label: <>Manage goals</>,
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
          Add your goal
        </button>
      ) : (
        <Menu
          block
          label="Your goals"
          align="left"
          items={items}
          trigger={
            <>
              <span className="min-w-0">
                <span className="block text-2xs font-sans-medium text-ink-faint">Your goal</span>
                <span className="line-clamp-2 text-sm font-sans-medium text-ink">
                  {active ? active.text : "No active goal"}
                </span>
              </span>
              <span className="shrink-0 text-ink-faint">
                <Ic n="chevd" size="s" />
              </span>
            </>
          }
        />
      )}
      <Modal open={creating} onClose={() => setCreating(false)} title="Add a goal">
        <GoalForm
          plain
          title="Add a goal"
          intro="One sentence. We suggest a path and open it for you."
          submitLabel="Add goal"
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
