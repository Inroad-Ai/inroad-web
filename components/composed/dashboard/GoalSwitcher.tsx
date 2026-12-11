"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { Modal } from "@/components/ui/Modal";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { statusOf } from "@/lib/journeys/goals";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { useCurrentUser, useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

const NO_COUNTS: Record<string, number> = {};

/** Active goal on top of the rail. Switching changes the journey, not the layout. */
export function GoalSwitcher() {
  const router = useRouter();
  const { id: userId } = useCurrentUser();
  const { goals, active, setActive, pause, resume } = useGoals();
  const [creating, setCreating] = useState(false);
  const [counts] = useUserState<Record<string, number>>("goalNew", NO_COUNTS);

  const others = goals.filter((g) => g.id !== active?.id && statusOf(g) === "active");
  const paused = goals.filter((g) => statusOf(g) === "paused");

  const items: MenuItem[] = [
    ...others.map((g) => ({
      key: g.id,
      label: (
        <>
          <span className="truncate">{g.text}</span>
          {counts[g.id] ? (
            <span className="ml-auto text-xs text-ink-muted">{counts[g.id]} new</span>
          ) : null}
        </>
      ),
      onSelect: () => {
        setActive(g.id);
        router.push("/overview");
      },
    })),
    ...(active
      ? [{ key: "pause", label: <>Pause this goal</>, onSelect: () => pause(active.id) }]
      : []),
    ...paused.map((g) => ({
      key: `resume-${g.id}`,
      label: <span className="truncate">Resume: {g.text}</span>,
      onSelect: () => resume(g.id),
    })),
    { key: "new", label: <>New goal</>, onSelect: () => setCreating(true) },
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

  // Until the signed-in user is read, show nothing rather than a flash of "No goal yet".
  if (userId === "anon") return <div className="goalsw" aria-hidden style={{ minHeight: 58 }} />;

  return (
    <div className="goalsw">
      <p className="gl">Your goal</p>
      <Menu
        label="Switch goal"
        align="left"
        size="sm"
        trigger={
          <span className="max-w-[10.5rem] truncate">
            {active ? JOURNEY_CONFIG[active.journey].label : "No goal yet"}
          </span>
        }
        items={items}
      />
      {active ? <p className="xs faint mt-1 line-clamp-2">{active.text}</p> : null}
      <Modal open={creating} onClose={() => setCreating(false)} title="New goal">
        <GoalForm
          plain
          title="New goal"
          intro="One sentence. We suggest a path, and you stay on this page."
          submitLabel="Add goal"
          onAdded={() => setCreating(false)}
          onCancel={() => setCreating(false)}
        />
      </Modal>
    </div>
  );
}
