"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { postPersonOutcome } from "@/lib/api-client/client";
import type { PersonOutcome } from "@/lib/types";
import { requireAccessToken } from "@/lib/auth-native/browser";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { invalidate } from "@/lib/data/use-live";
import { useGoals } from "@/lib/workspace/goals";

import { LivePersonEditor } from "./LivePersonEditor";

const OUTCOMES: { value: PersonOutcome; label: string }[] = [
  { value: "bounced", label: "It bounced" },
  { value: "wrong_person", label: "Wrong person" },
  { value: "no_reply", label: "No reply" },
];

/** A person's message plus the ways to record how reaching them went. */
export function LiveThread({
  personId,
  sequence = 0,
  editor = true,
}: {
  personId: string;
  sequence?: number;
  editor?: boolean;
}) {
  const [note, setNote] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { active } = useGoals();
  const contacts = useFounderContacts(active?.journey === "founder" ? active.id : null);
  const founder =
    contacts.status === "ready" ? contacts.data.find((c) => c.person_id === personId) : undefined;
  // A founder's customer has nothing to report until a message went out.
  const showOutcomes = !founder || ["sent", "contacted", "replied"].includes(founder.status);

  async function record(outcome: PersonOutcome) {
    setFailed(false);
    try {
      await postPersonOutcome(personId, outcome, await requireAccessToken());
      invalidate("people");
      invalidate("compan");
      setNote(
        outcome === "wrong_person"
          ? "Noted. We picked someone else to contact at that company."
          : "Noted.",
      );
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="space-y-6">
      {editor ? (
        <LivePersonEditor key={sequence} personId={personId} sequence={sequence} compact />
      ) : null}
      {showOutcomes ? (
        <section className="border-t border-line pt-5">
          <h2 className="text-base font-sans-semibold text-ink">How did it go?</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {OUTCOMES.map((o) => (
              <Button key={o.value} variant="quiet" size="sm" onClick={() => record(o.value)}>
                {o.label}
              </Button>
            ))}
          </div>
          {failed ? (
            <Notice tone="error" boxed>
              Could not save that. Try again.
            </Notice>
          ) : null}
          {note ? (
            <p role="status" className="mt-2 text-sm text-ink-muted">
              {note}{" "}
              <Link href="/messages" className="underline underline-offset-4">
                All messages
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
