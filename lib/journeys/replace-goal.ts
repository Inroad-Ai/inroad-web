import type { GoalCheck } from "./goals";

export interface Replaced {
  result: GoalCheck;
  /** The new goal was made, but the old one could not be marked done. */
  oldStillOpen: boolean;
}

/**
 * Makes a new goal and marks the one it replaces done, never leaving the person with neither.
 * With a free slot the new goal is made first, so a failure leaves the old one untouched. With
 * every slot taken the old one has to go first, and comes back if the new one cannot be made.
 */
export async function replaceGoal({
  hasRoom,
  create,
  finish,
  reopen,
}: {
  hasRoom: boolean;
  create: () => Promise<GoalCheck>;
  finish: () => Promise<GoalCheck>;
  reopen: () => Promise<GoalCheck>;
}): Promise<Replaced> {
  if (hasRoom) {
    const result = await create();
    if (!result.ok) return { result, oldStillOpen: false };
    return { result, oldStillOpen: !(await finish()).ok };
  }
  const finished = await finish();
  if (!finished.ok) return { result: finished, oldStillOpen: false };
  const result = await create();
  if (result.ok || (await reopen()).ok) return { result, oldStillOpen: false };
  return {
    result: {
      ok: false,
      reason: "failed",
      message: `${result.message} Your old pipeline is marked done for now. Reopen it in Settings.`,
    },
    oldStillOpen: false,
  };
}
