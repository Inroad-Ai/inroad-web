"use client";

import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { useGoalWork } from "@/lib/data/work";
import { workTitle } from "@/lib/work/work";
import { useGoals } from "@/lib/workspace/goals";

/** What is running for the pipeline on screen, in one line each. */
export function WorkingNow() {
  const { active } = useGoals();
  const work = useGoalWork(active?.id);
  if (work.status !== "ready" || work.data.running.length === 0) return null;
  return (
    <Panel title="Working now" action={<TextLink href="/live">Watch</TextLink>}>
      <ul role="status" className="grid gap-1 text-sm text-ink">
        {work.data.running.map((item) => (
          <li key={item.id}>{workTitle(item)}</li>
        ))}
      </ul>
    </Panel>
  );
}
