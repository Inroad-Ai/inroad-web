"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Drawer } from "@/components/ui/Drawer";
import { Notice } from "@/components/ui/Notice";
import { postPersonOutcome, type FounderContact } from "@/lib/api-client/client";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { CONTACTS_KEY } from "@/lib/data/founder-outreach";
import { leaveCompanyOut } from "@/lib/data/not-a-fit";
import { invalidate } from "@/lib/data/use-live";
import { NOT_A_FIT_REASONS, type NotAFitReason } from "@/lib/founder/not-a-fit";

const CHOICE =
  "min-h-11 w-full rounded-sm border border-solid border-line bg-surface px-3 text-left text-sm text-ink hover:bg-surface-raised disabled:opacity-50";

/** "Why is it not a fit?": the answer takes the company out, or moves on from the wrong person. */
export function NotFitDrawer({
  goalId,
  contact,
  onClose,
  onDone,
}: {
  goalId: string;
  contact: FounderContact;
  onClose: () => void;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  /** A reason that can also leave out every company of its kind waits for one more click. */
  const [asked, setAsked] = useState<NotAFitReason | null>(null);
  const [wholeKind, setWholeKind] = useState(false);
  const name = contact.customer.name;
  const kind = NOT_A_FIT_REASONS.find((each) => each.id === asked)?.kind;

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setFailed(false);
    try {
      await action();
      for (const key of ["people", "compan", "review", CONTACTS_KEY]) invalidate(key);
      onDone();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  const leaveOut = (reason: NotAFitReason, leaveOutKind = false) =>
    run(() =>
      leaveCompanyOut(
        { goalId, productId: contact.product_id },
        { name, reason, leave_out_kind: leaveOutKind },
      ),
    );

  return (
    <Drawer open onClose={onClose} label="Why is it not a fit?" side="right">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-base font-sans-semibold text-ink">Why is it not a fit?</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="grid flex-1 content-start gap-2 overflow-y-auto px-5 py-4">
          <p className="text-sm text-ink-muted">
            {name} leaves your list, later searches skip it, and nothing waiting to go to it is
            sent. If only the person is wrong, the company stays.
          </p>
          <button
            type="button"
            className={CHOICE}
            disabled={busy}
            onClick={() =>
              void run(async () =>
                postPersonOutcome(contact.person_id, "wrong_person", await requireAccessToken()),
              )
            }
          >
            Wrong person to write to
          </button>
          {NOT_A_FIT_REASONS.map((each) => (
            <button
              key={each.id}
              type="button"
              className={CHOICE}
              aria-pressed={asked === each.id}
              disabled={busy}
              onClick={() => {
                if (!each.kind) return void leaveOut(each.id);
                setAsked(each.id);
                setWholeKind(false);
              }}
            >
              {each.label}
            </button>
          ))}
          {asked && kind ? (
            <div className="grid gap-2 rounded-card border border-line p-3">
              <label className="flex items-center gap-2 text-sm text-ink">
                <Checkbox
                  checked={wholeKind}
                  onChange={(event) => setWholeKind(event.target.checked)}
                />
                Also leave out all {kind} in later searches
              </label>
              <div>
                <Button size="sm" loading={busy} onClick={() => void leaveOut(asked, wholeKind)}>
                  Leave it out
                </Button>
              </div>
            </div>
          ) : null}
          {failed ? <Notice tone="error">Could not save that. Try again.</Notice> : null}
        </div>
        <div className="border-t border-line px-5 py-4">
          <Button
            variant="quiet"
            size="sm"
            className="border-solid"
            disabled={busy}
            onClick={() => void leaveOut("other")}
          >
            Skip without a reason
          </Button>
        </div>
      </div>
    </Drawer>
  );
}
