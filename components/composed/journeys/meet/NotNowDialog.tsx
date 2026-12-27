"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { notBuilt, type CallPerson } from "@/lib/api-client/meet-calls-pending";
import { setNotNow } from "@/lib/data/call-actions";
import { firstName, monthChoices } from "@/lib/data/conversations";
import { actionError } from "@/lib/data/meet-people";

/** They said not now: she can pick a month to ask again. */
export function NotNowDialog({
  goalId,
  person,
  onClose,
  onMissing,
}: {
  goalId: string;
  person: CallPerson;
  onClose: () => void;
  /** The API does not have this yet. */
  onMissing: () => void;
}) {
  const [month, setMonth] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await setNotNow(goalId, person.id, month || null);
      onClose();
    } catch (caught) {
      if (notBuilt(caught)) {
        onMissing();
        onClose();
      } else {
        setError(actionError(caught));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`${firstName(person.name)} said not now`}>
      <p className="text-sm text-ink-muted">
        They leave your columns and nobody writes to them until you bring them back.
      </p>
      <label htmlFor="ask-again" className="mt-3 block text-sm font-sans-semibold text-ink">
        Ask again (optional)
      </label>
      <select
        id="ask-again"
        value={month}
        onChange={(event) => setMonth(event.target.value)}
        className="mt-1 h-11 w-full rounded-sm border border-line-control bg-paper px-3 text-sm text-ink"
      >
        <option value="">No month</option>
        {monthChoices().map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
      {error ? <Notice className="mt-2">{error}</Notice> : null}
      <div className="mt-4 flex gap-2">
        <Button type="button" className="max-sm:h-11" loading={busy} onClick={() => void save()}>
          Save
        </Button>
        <Button
          type="button"
          variant="quiet"
          className="border-solid max-sm:h-11"
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
