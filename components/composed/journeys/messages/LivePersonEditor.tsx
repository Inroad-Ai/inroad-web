"use client";

import { FounderDraftEditor } from "@/components/composed/journeys/founder/live/FounderDraftEditor";
import { useGoals } from "@/lib/workspace/goals";

import { LiveDraftEditor } from "./LiveDraftEditor";

/** The message editor for the active goal: a founder's customers get their own actions. */
export function LivePersonEditor({
  personId,
  compact = false,
  sequence = 0,
}: {
  personId: string;
  compact?: boolean;
  sequence?: number;
}) {
  const { active } = useGoals();
  if (active?.journey === "founder")
    return <FounderDraftEditor personId={personId} compact={compact} sequence={sequence} />;
  return <LiveDraftEditor personId={personId} compact={compact} sequence={sequence} />;
}
