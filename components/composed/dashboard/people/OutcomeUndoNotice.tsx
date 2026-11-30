"use client";

import { OUTCOME_EFFECT, outcomeUndoMessage } from "@/lib/outcomes";
import { Notice } from "@/components/ui/Notice";

import type { OutcomeAction } from "./useOutcomeAction";

/** Shown for ten seconds after an outcome is set: what changed, and Undo.
 * Also carries a failed save. */
export function OutcomeUndoNotice({ action }: { action: OutcomeAction }) {
  const { pendingUndo, error, undo, dismissUndo, busyId } = action;

  return (
    <>
      {error ? <Notice className="mt-3">{error}</Notice> : null}
      {pendingUndo ? (
        <div
          role="status"
          className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-nest bg-surface-raised px-3.5 py-2.5 text-sm text-ink"
        >
          <span>
            {outcomeUndoMessage(pendingUndo.name, pendingUndo.outcome)}
            {pendingUndo.outcome ? (
              <span className="text-ink-muted"> {OUTCOME_EFFECT[pendingUndo.outcome]}</span>
            ) : null}
          </span>
          <button type="button" className="btn sm" disabled={busyId !== null} onClick={undo}>
            Undo
          </button>
          <button type="button" className="btn sm t" onClick={dismissUndo}>
            Dismiss
          </button>
        </div>
      ) : null}
    </>
  );
}
