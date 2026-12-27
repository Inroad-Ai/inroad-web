"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Notice } from "@/components/ui/Notice";
import type { CallPerson } from "@/lib/api-client/meet-calls-pending";
import { clearNotNow } from "@/lib/data/call-actions";
import { askAgainLine, notNowBar } from "@/lib/data/conversations";
import { actionError } from "@/lib/data/meet-people";

/** Under the board: how many said not now, who, and a way to bring them back. */
export function NotNowBar({ goalId, people }: { goalId: string; people: CallPerson[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const bar = notNowBar(people);
  if (!bar) return null;

  async function bringBack(personId: string) {
    setBusy(personId);
    setError(null);
    try {
      await clearNotNow(goalId, personId);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-3 rounded-card border border-line-strong px-4 py-2 text-sm text-ink">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-accent">
          <Ic n="info" />
        </span>
        <span className="min-w-0 flex-1">{bar.text}</span>
        <Button
          type="button"
          size="sm"
          variant="quiet"
          className="border-solid max-sm:h-11"
          aria-expanded={open}
          onClick={() => setOpen((now) => !now)}
        >
          {open ? "Hide" : "See who said not now"}
        </Button>
      </div>
      {open ? (
        <ul className="mt-2 divide-y divide-line">
          {bar.people.map((person) => (
            <li key={person.id} className="flex flex-wrap items-center gap-3 py-2">
              <span className="min-w-0 flex-1">
                <Link
                  href={`/conversations/${person.id}`}
                  className="font-sans-semibold underline-offset-4 hover:underline"
                >
                  {person.name}
                </Link>
                <span className="block text-ink-muted">
                  {askAgainLine(person.not_now?.ask_again_on)}
                </span>
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="max-sm:h-11"
                loading={busy === person.id}
                onClick={() => void bringBack(person.id)}
              >
                Bring them back
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? <Notice>{error}</Notice> : null}
    </div>
  );
}
