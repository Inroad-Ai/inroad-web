"use client";

import { FounderWritingPage } from "@/components/composed/journeys/founder/writing/FounderWritingPage";
import { WritingPage } from "@/components/composed/journeys/meet/WritingPage";
import { useGoals } from "@/lib/workspace/goals";

export default function Page() {
  const { active } = useGoals();
  return active?.journey === "founder" ? <FounderWritingPage /> : <WritingPage />;
}
