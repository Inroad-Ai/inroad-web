/** Which events finishing setup sends. The API answers a second submit with the pipeline it
 * already has, so without this the same setup would be counted twice. */

export type SetupEvent = "goal_created" | "onboarding_completed";

interface FinishedSetup {
  userId: string;
  goalId: string;
  /** Pipelines the person had when setup opened. */
  knownGoalIds: readonly string[];
  /** What `setupMark` last stored in this browser, which another tab may have written. */
  counted: string | null;
}

export const SETUP_COUNTED_KEY = "inroad:setup-counted";

export const setupMark = (userId: string, goalId: string): string => `${userId}:${goalId}`;

export function setupEvents({
  userId,
  goalId,
  knownGoalIds,
  counted,
}: FinishedSetup): SetupEvent[] {
  if (knownGoalIds.includes(goalId) || counted === setupMark(userId, goalId)) return [];
  if (counted?.startsWith(`${userId}:`)) return ["goal_created"];
  return ["goal_created", "onboarding_completed"];
}
