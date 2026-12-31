"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import { ApiError, type FounderContact } from "@/lib/api-client/client";
import { scheduleReply } from "@/lib/data/founder-reply-later";
import { fromZoned, quickPicks, sendTime, timeProblem } from "@/lib/founder/send-later";

import { CONNECTIONS_HREF } from "./live/ReachTo";
import { useFounderZone } from "./useFounderZone";

const TRUSTED = ["verified", "published"];

/** "Send later": pick a time, then confirm. It goes from the founder's Gmail. */
export function FounderSendLater({
  goalId,
  contact,
  text,
}: {
  goalId: string;
  contact: FounderContact;
  text: string;
}) {
  const zone = useFounderZone();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const trusted = TRUSTED.includes(contact.email_status ?? "");

  if (!contact.email) return null;

  function close() {
    setOpen(false);
    setAt(null);
    setTyped("");
    setError(null);
  }

  async function save() {
    const problem = timeProblem(at);
    if (problem || !at) {
      setError({ code: "", message: problem ?? "Pick a date and time." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await scheduleReply(goalId, contact.person_id, {
        text,
        send_at: at,
        allow_risky: !trusted,
      });
      close();
    } catch (caught) {
      setError({
        code: caught instanceof ApiError ? (caught.code ?? "") : "",
        message: caught instanceof Error ? caught.message : "Something went wrong. Try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <Button
        type="button"
        variant="quiet"
        className="max-sm:h-11"
        disabled={!text.trim()}
        onClick={() => setOpen(true)}
      >
        Send later
      </Button>
    );
  }

  return (
    <div role="group" aria-label="Send later" className="order-last w-full space-y-3">
      <div className="flex flex-wrap gap-2">
        {quickPicks(zone).map((pick) => (
          <Button
            key={pick.label}
            type="button"
            variant="quiet"
            className="max-sm:h-11"
            aria-pressed={at === pick.at}
            onClick={() => {
              setAt(pick.at);
              setTyped("");
              setError(null);
            }}
          >
            {pick.label}
          </Button>
        ))}
      </div>
      <Field
        label="Or pick a date and time"
        htmlFor="reply-later-at"
        hint={`Times are in ${zone}.`}
      >
        <Input
          id="reply-later-at"
          type="datetime-local"
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value);
            setAt(fromZoned(event.target.value, zone));
            setError(null);
          }}
        />
      </Field>
      {at ? (
        <p className="text-sm text-ink" role="status">
          Send this to <b className="break-all">{contact.email}</b> on {sendTime(at, zone)}?
        </p>
      ) : null}
      {trusted ? null : (
        <p className="text-sm text-ink-muted">
          Nobody confirmed this address, so it may bounce. Send it if you trust it.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="max-sm:h-11"
          loading={busy}
          disabled={!at || !text.trim()}
          onClick={() => void save()}
        >
          Yes, send it then
        </Button>
        <Button
          type="button"
          variant="quiet"
          className="max-sm:h-11"
          disabled={busy}
          onClick={close}
        >
          Not now
        </Button>
      </div>
      {error ? (
        <Notice boxed>
          {error.message}{" "}
          {error.code === "gmail_not_connected" || error.code === "reply_check_unavailable" ? (
            <TextLink href={CONNECTIONS_HREF}>Connect Gmail</TextLink>
          ) : null}
        </Notice>
      ) : null}
    </div>
  );
}
