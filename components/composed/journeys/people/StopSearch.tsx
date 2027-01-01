"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import { actionError, stopSearch } from "@/lib/data/meet-people";
import { foundByRun } from "@/lib/data/meet-people-view";

/** Stops the running search, after showing what it has found so the person can
 * keep it or throw it away. The search goes on while they look. */
export function StopSearch({ goalId, run }: { goalId: string; run: MeetPeopleRun }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"keep" | "discard" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const found = foundByRun(run);

  const stop = async (keep: boolean) => {
    setBusy(keep ? "keep" : "discard");
    setError(null);
    try {
      await stopSearch(goalId, run.run_id, keep);
      setOpen(false);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <Button
        size="sm"
        className="border-solid max-sm:h-11"
        variant="quiet"
        icon={<Ic n="stop" />}
        onClick={() => setOpen(true)}
      >
        Stop search
      </Button>
      {open ? (
        <Modal open onClose={() => setOpen(false)} title="Stop this search?">
          <p className="text-sm text-ink-muted">
            {found.length
              ? "It keeps going while you decide. This is what it has found so far."
              : "It has not found anyone yet."}
          </p>
          {found.length ? (
            <ul className="mt-3 max-h-64 divide-y divide-line overflow-y-auto rounded-md border border-line">
              {found.map((person) => (
                <li key={person.name} className="px-3 py-2 text-sm">
                  <span className="font-sans-semibold text-ink">{person.name}</span>
                  {person.line ? <span className="text-ink-muted"> · {person.line}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-3 text-xs text-ink-muted">
            Kept people are not sent for email lookup. Stopping still counts as one search.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {found.length ? (
              <Button
                size="sm"
                loading={busy === "keep"}
                disabled={busy !== null}
                onClick={() => void stop(true)}
              >
                Stop and keep these
              </Button>
            ) : null}
            <Button
              size="sm"
              className="border-solid"
              variant="quiet"
              loading={busy === "discard"}
              disabled={busy !== null}
              onClick={() => void stop(false)}
            >
              {found.length ? "Stop and discard" : "Stop search"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy !== null}
              onClick={() => setOpen(false)}
            >
              Let it finish
            </Button>
          </div>
          {error ? <Notice className="mt-3">{error}</Notice> : null}
        </Modal>
      ) : null}
    </>
  );
}
