"use client";

import { GoalForm } from "@/components/composed/journeys/GoalForm";
import { Panel } from "@/components/ui/Panel";

/** Turns what the user explored into a goal. Saved items are kept. */
export function GoalMaker({
  initial,
  intro = "Edit the sentence if you like. Everything you saved stays where it is.",
  onCancel,
  onAdded,
  industry,
}: {
  initial: string;
  industry?: string;
  intro?: string;
  onCancel?: () => void;
  onAdded?: () => void;
}) {
  return (
    <Panel title="Turn this into a goal">
      <GoalForm
        plain
        title="Turn this into a goal"
        intro={intro}
        initial={initial}
        submitLabel="Create goal"
        onCancel={onCancel}
        onAdded={onAdded}
        industry={industry}
      />
    </Panel>
  );
}
