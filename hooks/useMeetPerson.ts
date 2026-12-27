"use client";

import type { MeetPerson } from "@/lib/api-client/meet-people";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useGoals } from "@/lib/workspace/goals";

/** One person of the selected goal, for a page header. Null until known. */
export function useMeetPerson(personId: string): MeetPerson | null {
  const { active } = useGoals();
  const goalId = active?.journey === "meet_people" ? active.id : undefined;
  const state = useMeetGoalPeople(goalId);
  if (state.status !== "ready") return null;
  return uniquePeople(state.data).find((person) => person.id === personId) ?? null;
}
