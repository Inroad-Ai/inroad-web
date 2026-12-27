"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { Textarea } from "@/components/ui/Textarea";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { composeLink, MAX_MESSAGE, MAX_WISH } from "@/lib/data/conversations";
import { usableEmail } from "@/lib/data/email-rule";
import { actionError, replyTo } from "@/lib/data/meet-people";
import { useMessages } from "@/lib/workspace/messages";

/** Paste what they wrote, get a reply to edit. Nothing is saved or sent here. */
export function ReplyHelper({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const { threads } = useMessages();
  const thread = threads.find((t) => t.personId === person.id)?.gmailThreadId;
  const [theirs, setTheirs] = useState("");
  const [wish, setWish] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function write() {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      setReply(await replyTo(goalId, person.id, theirs.trim(), wish.trim()));
    } catch (caught) {
      setError(actionError(caught));
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(reply ?? "");
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the reply and copy it yourself.");
    }
  }

  return (
    <Panel title="Answer them">
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void write();
        }}
      >
        <p className="text-sm text-ink-muted">
          Inroad can see that someone answered, not what they wrote. Paste their words here.
        </p>
        <Field label="Their answer" htmlFor="their-message">
          <Textarea
            id="their-message"
            maxLength={MAX_MESSAGE}
            value={theirs}
            onChange={(event) => setTheirs(event.target.value)}
          />
        </Field>
        <Field label="What you want to say (optional)" htmlFor="reply-wish">
          <Input
            id="reply-wish"
            maxLength={MAX_WISH}
            value={wish}
            onChange={(event) => setWish(event.target.value)}
          />
        </Field>
        <div>
          <Button type="submit" size="sm" loading={busy} disabled={!theirs.trim()}>
            {reply === null ? "Write a reply" : "Write it again"}
          </Button>
        </div>
      </form>
      {error ? (
        <Notice boxed className="mt-3">
          {error}
        </Notice>
      ) : null}
      {reply !== null ? (
        <div className="mt-4 grid gap-3">
          <Field label="Your reply" htmlFor="reply-text">
            <Textarea
              id="reply-text"
              className="min-h-48"
              value={reply}
              onChange={(event) => setReply(event.target.value)}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="quiet" onClick={() => void copy()}>
              Copy
            </Button>
            <TextLink
              href={
                thread
                  ? `https://mail.google.com/mail/u/0/#all/${thread}`
                  : composeLink(usableEmail(person), reply)
              }
              external
              className="text-sm"
            >
              Open in Gmail
            </TextLink>
          </div>
          {thread ? (
            <p className="text-sm text-ink-muted">Copy the reply, then paste it in Gmail.</p>
          ) : null}
          {note ? <Notice tone="neutral">{note}</Notice> : null}
        </div>
      ) : null}
    </Panel>
  );
}
