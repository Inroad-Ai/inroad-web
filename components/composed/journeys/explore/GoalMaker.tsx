"use client";

import { GoalForm } from "@/components/composed/journeys/GoalForm";

/** Turns what the user explored into a goal. Saved items are kept. */
export function GoalMaker({ initial, onCancel }: { initial: string; onCancel?: () => void }) {
  return (
    <GoalForm
      title="Turn this into a goal"
      intro="Edit the sentence if you like. Everything you saved stays where it is."
      initial={initial}
      submitLabel="Create goal"
      onCancel={onCancel}
    />
  );
}
