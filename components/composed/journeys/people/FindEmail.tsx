"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import { actionError, lookUpEmail } from "@/lib/data/meet-people";

export const NO_EMAIL_FOUND = "No email turned up for this person.";

/** Looks the person up with the user's own email finder. Nothing is guessed:
 * when the finder has nothing, it says so. */
export function FindEmail({
  goalId,
  personId,
  onDone,
}: {
  goalId: string;
  personId: string;
  onDone?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [needsAccount, setNeedsAccount] = useState(false);

  const look = async () => {
    setBusy(true);
    setMessage(null);
    setNeedsAccount(false);
    try {
      if (await lookUpEmail(goalId, personId)) onDone?.();
      else setMessage(NO_EMAIL_FOUND);
    } catch (caught) {
      const text = actionError(caught);
      setNeedsAccount(/connect|provider/i.test(text));
      setMessage(text);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button size="xs" variant="quiet" loading={busy} onClick={() => void look()}>
        Find their email
      </Button>
      {message ? (
        <p role="status" className="text-sm text-ink-muted">
          {message}
          {needsAccount ? (
            <>
              {" "}
              <TextLink href="/integrations">Connect Hunter or Apollo</TextLink>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
