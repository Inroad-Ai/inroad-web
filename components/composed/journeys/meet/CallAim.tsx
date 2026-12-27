"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { savePrep } from "@/lib/data/call-actions";
import { actionError } from "@/lib/data/meet-people";

import { CallCard } from "./CallCard";

/** Her aim, which she can change until the call is saved as done. */
export function CallAim({
  goalId,
  personId,
  aim,
  locked,
}: {
  goalId: string;
  personId: string;
  aim: string;
  locked: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const next = draft?.trim();
    if (!next) return setError("Write your aim first.");
    setBusy(true);
    setError(null);
    try {
      await savePrep(goalId, personId, { aim: next });
      setDraft(null);
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <CallCard
      title="Your aim"
      action={
        !locked && draft === null ? (
          <button
            type="button"
            className="min-h-8 text-sm font-sans-medium text-accent-hover underline decoration-accent-line underline-offset-4 max-sm:min-h-11"
            onClick={() => setDraft(aim)}
          >
            Change
          </button>
        ) : null
      }
    >
      {draft === null ? (
        <p className="break-words text-lg font-sans-semibold text-ink">{aim}</p>
      ) : (
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <Input
            aria-label="Your aim"
            autoFocus
            maxLength={300}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="max-sm:h-11" loading={busy}>
              Save
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="max-sm:h-11"
              disabled={busy}
              onClick={() => {
                setDraft(null);
                setError(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      {error ? <Notice className="mt-2">{error}</Notice> : null}
    </CallCard>
  );
}
