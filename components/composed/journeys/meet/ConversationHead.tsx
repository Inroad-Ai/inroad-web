"use client";

import { useState } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { CallPerson } from "@/lib/api-client/meet-calls-pending";
import { clearNotNow } from "@/lib/data/call-actions";
import { askAgainLine, callIsOver, conversationTitle, firstName } from "@/lib/data/conversations";
import { actionError, markAnswered } from "@/lib/data/meet-people";
import { useMessages } from "@/lib/workspace/messages";

import { NotNowDialog } from "./NotNowDialog";

/** Who it is, where it stands and what she can do next. */
export function ConversationHead({ person, goalId }: { person: CallPerson; goalId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [hidden, setHidden] = useState(false);
  const subject = useMessages().byPerson(person.id)?.subject;
  const at = person.conversation;
  const base = `/conversations/${person.id}`;
  const over = at === "call_booked" && person.meeting ? callIsOver(person.meeting) : false;
  const who = [person.title, person.org, person.place].filter(Boolean).join(", ");

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <Avatar name={person.name} />
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="text-lg font-sans-semibold text-ink">{conversationTitle(person)}</h2>
        <p className="text-sm text-ink-muted">
          {[who, subject ? `About “${subject}”` : ""].filter(Boolean).join(". ")}
        </p>
        {person.not_now ? (
          <p className="text-sm text-ink">
            {firstName(person.name)} said not now. {askAgainLine(person.not_now.ask_again_on)}
          </p>
        ) : null}
        {over ? (
          <p className="text-sm text-ink">The time of this call has passed. How did it go?</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {at === "none" || at === "written" || at === "sent" ? (
          <Button
            type="button"
            variant="quiet"
            className="border-solid max-sm:h-11"
            loading={busy}
            title="Use this if they answered somewhere Inroad cannot see."
            onClick={() => void run(() => markAnswered(goalId, person.id))}
          >
            Mark as answered
          </Button>
        ) : null}
        {person.not_now ? (
          <Button
            type="button"
            variant="quiet"
            className="border-solid max-sm:h-11"
            loading={busy}
            onClick={() => void run(() => clearNotNow(goalId, person.id))}
          >
            Bring them back
          </Button>
        ) : null}
        {person.not_now === null && !hidden && (at === "sent" || at === "answered") ? (
          <Button
            type="button"
            variant="ghost"
            className="max-sm:h-11"
            onClick={() => setAsking(true)}
          >
            Not now
          </Button>
        ) : null}
        {at === "call_booked" ? (
          <Button
            href={`${base}/before`}
            variant={over ? "quiet" : "primary"}
            className="border-solid max-sm:h-11"
          >
            Before the call
          </Button>
        ) : null}
        {at === "call_booked" || at === "met" ? (
          <Button
            href={`${base}/after`}
            variant={over ? "primary" : "quiet"}
            className="border-solid max-sm:h-11"
          >
            After the call
          </Button>
        ) : null}
      </div>
      {error ? <Notice className="basis-full">{error}</Notice> : null}
      {asking ? (
        <NotNowDialog
          goalId={goalId}
          person={person}
          onClose={() => setAsking(false)}
          onMissing={() => setHidden(true)}
        />
      ) : null}
    </div>
  );
}
