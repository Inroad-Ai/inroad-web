"use client";

import { useEffect, useRef, useState } from "react";

import { postPersonOutcome } from "@/lib/api-client/client";
import { OUTCOME_UNDO_SECONDS } from "@/lib/outcomes";
import type { Person, PersonOutcome } from "@/lib/types";

export interface OutcomeUndo {
  personId: string;
  name: string;
  /** What was just set, and what to put back. */
  outcome: PersonOutcome | null;
  previous: PersonOutcome | null;
}

export interface OutcomeAction {
  mark: (person: Person, outcome: PersonOutcome | null) => Promise<void>;
  undo: () => Promise<void>;
  dismissUndo: () => void;
  busyId: string | null;
  error: string;
  pendingUndo: OutcomeUndo | null;
}

/** Marks how reaching a person went, and keeps a ten-second undo. `onApplied`
 * gets the updated person and runs before the call settles: use it to refetch
 * whatever the outcome changes (a wrong person changes the company's picks). */
export function useOutcomeAction({
  getToken,
  onApplied,
}: {
  getToken: () => Promise<string>;
  onApplied: (person: Person) => void | Promise<void>;
}): OutcomeAction {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pendingUndo, setPendingUndo] = useState<OutcomeUndo | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => clearTimer(), []);

  function clearTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }

  function dismissUndo() {
    clearTimer();
    setPendingUndo(null);
  }

  async function apply(personId: string, outcome: PersonOutcome | null) {
    setBusyId(personId);
    setError("");
    try {
      const updated = await postPersonOutcome(personId, outcome, await getToken());
      await onApplied(updated);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that outcome.");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function mark(person: Person, outcome: PersonOutcome | null) {
    if (busyId) return;
    const previous = person.outcome ?? null;
    if (outcome === previous) return;
    dismissUndo();
    if (!(await apply(person.id, outcome))) return;
    setPendingUndo({ personId: person.id, name: person.name, outcome, previous });
    timer.current = setTimeout(() => setPendingUndo(null), OUTCOME_UNDO_SECONDS * 1000);
  }

  async function undo() {
    if (!pendingUndo || busyId) return;
    const { personId, previous } = pendingUndo;
    dismissUndo();
    await apply(personId, previous);
  }

  return { mark, undo, dismissUndo, busyId, error, pendingUndo };
}
