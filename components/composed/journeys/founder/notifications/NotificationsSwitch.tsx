"use client";

import type { ReactNode } from "react";

import { useGoals } from "@/lib/workspace/goals";

import { LoadingRows } from "../live/GoalGate";
import { FounderNotificationsPage } from "./FounderNotificationsPage";

/** A founder goal has its own notifications; every other one keeps `children`. */
export function NotificationsSwitch({ children }: { children: ReactNode }) {
  const { active, goalsLoaded } = useGoals();
  if (!goalsLoaded) return <LoadingRows label="Loading notifications" />;
  if (active?.journey !== "founder") return children;
  return <FounderNotificationsPage key={active.id} goalId={active.id} />;
}
