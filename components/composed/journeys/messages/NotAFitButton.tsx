"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { postPersonOutcome } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { setNotRelevant } from "@/lib/data/meet-people";
import { invalidate } from "@/lib/data/use-live";
import { findsPeople } from "@/lib/journeys/config";
import { useGoals } from "@/lib/workspace/goals";

export function NotAFitButton({ personId, onDone }: { personId: string; onDone: () => void }) {
  const { active } = useGoals();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function confirm() {
    setBusy(true);
    setFailed(false);
    try {
      if (active && findsPeople(active.journey)) {
        await setNotRelevant(active.id, personId, true);
      } else {
        await postPersonOutcome(personId, "wrong_person", await requireAccessToken());
      }
      for (const key of ["people", "compan", "review", "founder-contacts"]) invalidate(key);
      setAsking(false);
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex flex-wrap items-center gap-2">
      {asking ? (
        <>
          <span className="text-sm text-ink">Leave them out?</span>
          <Button size="sm" loading={busy} onClick={() => void confirm()}>
            Yes
          </Button>
          <Button size="sm" variant="quiet" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </>
      ) : (
        <Button size="sm" variant="quiet" onClick={() => setAsking(true)}>
          Not a fit
        </Button>
      )}
      {failed ? <Notice tone="error">Could not save that. Try again.</Notice> : null}
    </span>
  );
}
