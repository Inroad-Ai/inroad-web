/** The four setup steps, and where a saved draft picks up again. */

export const TOTAL_STEPS = 4;

export const STEP = {
  about: 1,
  words: 2,
  pick: 3,
  pipeline: 4,
} as const;

/** The step in the URL, kept within 1 to 4. Anything unreadable is step 1. */
export function stepFromUrl(raw: string | null): number {
  const step = Math.floor(Number(raw));
  if (!Number.isFinite(step) || step < 1) return 1;
  return Math.min(step, TOTAL_STEPS);
}

export interface SavedProgress {
  step: number;
  journey: string | null;
  about: string;
  confirmed?: unknown;
}

/** Where a saved draft resumes. `reread` means the answers must be read again to rebuild
 * what was confirmed before that step can show. Drafts from the old flow used steps up to 5. */
export function resumeStep(draft: SavedProgress): { step: number; reread: boolean } {
  let step = Math.min(Math.max(Math.floor(draft.step) || 1, 1), TOTAL_STEPS);
  if (step === STEP.pipeline && !draft.journey) step = STEP.pick;
  if (step >= STEP.pick && !draft.confirmed) {
    if (draft.about.trim()) return { step, reread: true };
    return { step: STEP.words, reread: false };
  }
  return { step, reread: false };
}

/** True when the person has saved nothing yet. The lookup at sign-up makes a draft of its own,
 * so a draft can exist before they start. */
export function isUntouched(
  draft:
    | (Omit<SavedProgress, "about"> & {
        goal: string;
        rows: readonly { source: string }[];
        resume?: unknown;
      })
    | null,
): boolean {
  if (!draft) return true;
  const told = draft.rows.some((row) => row.source === "told");
  return (
    draft.step <= 1 && !told && !draft.goal && !draft.journey && !draft.confirmed && !draft.resume
  );
}
