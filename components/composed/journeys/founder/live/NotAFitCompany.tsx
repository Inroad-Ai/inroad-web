"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import type { ProductRef } from "@/lib/data/founder";
import { leaveCompanyOut } from "@/lib/data/not-a-fit";
import { NOT_A_FIT_REASONS, type NotAFitReason } from "@/lib/founder/not-a-fit";

/** "Not a fit" on a company: asks why, then takes it out of the list. */
export function NotAFitCompany({
  target,
  name,
  onDone,
}: {
  target: ProductRef;
  name: string;
  onDone: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState<NotAFitReason | "">("");
  const [wholeKind, setWholeKind] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const kind = NOT_A_FIT_REASONS.find((each) => each.id === reason)?.kind;

  async function confirm() {
    if (!reason) return;
    setBusy(true);
    setFailed(false);
    try {
      await leaveCompanyOut(target, {
        name,
        reason,
        leave_out_kind: Boolean(kind) && wholeKind,
      });
      onDone();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  if (!asking) {
    return (
      <Button size="sm" variant="quiet" onClick={() => setAsking(true)}>
        Not a fit
      </Button>
    );
  }

  return (
    <div className="order-first grid w-full gap-2 rounded-card border border-line p-3">
      <p className="text-sm text-ink">
        Why is {name} not a fit? It leaves your list, later searches skip it, and nothing waiting to
        go to it is sent.
      </p>
      <Select
        aria-label="Reason"
        value={reason}
        onChange={(event) => {
          setReason(event.target.value as NotAFitReason);
          setWholeKind(false);
        }}
      >
        <option value="" disabled>
          Choose a reason
        </option>
        {NOT_A_FIT_REASONS.map((each) => (
          <option key={each.id} value={each.id}>
            {each.label}
          </option>
        ))}
      </Select>
      {kind ? (
        <label className="flex items-center gap-2 text-sm text-ink">
          <Checkbox checked={wholeKind} onChange={(event) => setWholeKind(event.target.checked)} />
          Also leave out all {kind} in later searches
        </label>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!reason} loading={busy} onClick={() => void confirm()}>
          Leave it out
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>
          Cancel
        </Button>
      </div>
      {failed ? <Notice tone="error">Could not save that. Try again.</Notice> : null}
    </div>
  );
}
