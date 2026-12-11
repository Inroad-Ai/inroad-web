"use client";

import { useRouter } from "next/navigation";

import { Menu, type MenuItem } from "@/components/ui/Menu";
import { JOURNEY_CONFIG } from "@/lib/journeys/config";
import { useGoals } from "@/lib/workspace/goals";
import { useUserState } from "@/lib/workspace/store";

const NO_COUNTS: Record<string, number> = {};

/** Active goal on top of the rail. Switching changes the journey, not the layout. */
export function GoalSwitcher() {
  const router = useRouter();
  const { goals, active, setActive, pause, resume } = useGoals();
  const [counts] = useUserState<Record<string, number>>("goalNew", NO_COUNTS);

  const others = goals.filter((g) => g.id !== active?.id && !g.paused);
  const paused = goals.filter((g) => g.paused);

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
    { key: "new", label: <>New goal</>, onSelect: () => router.push("/overview?goal=new") },
  ];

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
    </div>
  );
}
