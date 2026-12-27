"use client";

import { useState } from "react";

import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { CallPerson, CallPromise } from "@/lib/api-client/meet-calls-pending";
import { changePromise } from "@/lib/data/call-actions";
import { dueLine } from "@/lib/data/calls";
import { firstName } from "@/lib/data/conversations";
import { actionError } from "@/lib/data/meet-people";

import { CallCard } from "./CallCard";
import { DueDay } from "./DueDay";

/** What was promised in the call. Pressing a row marks it done, or open again. */
export function PromiseList({ goalId, person }: { goalId: string; person: CallPerson }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const promises = person.meeting?.promises ?? [];

  // The API knows days once it keeps the other new fields.
  const days = person.answer !== undefined || promises.some((p) => p.due !== undefined);

  async function change(at: number, patch: Partial<CallPromise>) {
    setBusy(true);
    setError(null);
    try {
      await changePromise(goalId, person, at, patch);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <CallCard title="Promises from the call">
      {promises.length ? (
        <ul className="divide-y divide-line">
          {promises.map((promise, i) => {
            const state = dueLine(promise);
            const tone = promise.done
              ? "bg-success-subtle text-success"
              : "bg-warning-subtle text-warning";
            return (
              <li key={`${i}-${promise.text}`} className="py-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={promise.done}
                  disabled={busy}
                  onClick={() => void change(i, { done: !promise.done })}
                  className="flex min-h-14 w-full items-center gap-3 rounded-sm py-1 text-left text-sm"
                >
                  <span
                    aria-hidden
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-sm ${tone}`}
                  >
                    <Ic n={promise.done ? "check" : "clock"} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-sans-semibold text-ink">
                      {promise.text}
                    </span>
                    <span className="block text-ink-muted">
                      {promise.by === "them"
                        ? `${firstName(person.name)} promised`
                        : "You promised"}
                    </span>
                  </span>
                  <span className={`rounded-chip px-2.5 py-0.5 text-xs font-sans-semibold ${tone}`}>
                    {state.text}
                  </span>
                </button>
                {days && !promise.done ? (
                  <DueDay
                    text={promise.text}
                    due={promise.due ?? null}
                    busy={busy}
                    onSave={(day) => void change(i, { due: day })}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">Nothing was promised.</p>
      )}
      {error ? <Notice className="mt-2">{error}</Notice> : null}
    </CallCard>
  );
}
