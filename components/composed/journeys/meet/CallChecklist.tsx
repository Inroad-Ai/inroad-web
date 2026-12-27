"use client";

import { useState } from "react";

import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { CheckItem } from "@/lib/api-client/meet-calls-pending";
import { savePrep } from "@/lib/data/call-actions";
import { actionError } from "@/lib/data/meet-people";

import { CallCard } from "./CallCard";

/** Short things to do before the call. Each tick is saved at once. */
export function CallChecklist({
  goalId,
  personId,
  saved,
  locked,
}: {
  goalId: string;
  personId: string;
  saved: CheckItem[];
  locked: boolean;
}) {
  const [list, setList] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function tick(at: number) {
    const before = list;
    const next = list.map((item, i) => (i === at ? { ...item, done: !item.done } : item));
    setList(next);
    setBusy(true);
    setError(null);
    try {
      await savePrep(goalId, personId, { checklist: next });
    } catch (caught) {
      setList(before);
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <CallCard title="Before the call">
      <ul>
        {list.map((item, i) => (
          <li key={item.text}>
            <button
              type="button"
              role="checkbox"
              aria-checked={item.done}
              disabled={locked || busy}
              onClick={() => void tick(i)}
              className="flex min-h-11 w-full items-center gap-3 rounded-sm text-left text-sm text-ink"
            >
              <span
                aria-hidden
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
                  item.done ? "border-success bg-success text-on-ink" : "border-line-control"
                }`}
              >
                {item.done ? <Ic n="check" size="xs" /> : null}
              </span>
              <span className="min-w-0 break-words">{item.text}</span>
            </button>
          </li>
        ))}
      </ul>
      {error ? <Notice className="mt-2">{error}</Notice> : null}
    </CallCard>
  );
}
