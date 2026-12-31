"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { useSettings } from "@/hooks/useSettings";
import { useNeverContact } from "@/lib/data/do-not-contact";
import { useFromAccount, useMailbox } from "@/lib/data/sending";
import { useEmailDraft, type EmailDraft, type Failure } from "@/lib/data/outreach";
import { describeEmailStatus } from "@/lib/email-trust";
import { usePeople } from "@/lib/data/people";
import { useGoals } from "@/lib/workspace/goals";
import { EmailRuleBlock } from "@/components/composed/journeys/people/EmailRuleBlock";
import { usableEmail } from "@/lib/data/email-rule";
import { useMeetGoalPeople } from "@/lib/data/meet-people";
import { uniquePeople } from "@/lib/data/meet-people-view";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { useLiveReview } from "@/lib/data/review";
import { findsPeople } from "@/lib/journeys/config";
import type { Person } from "@/lib/workspace/types";

/** Who the draft is to: a person from the people list, or, for drafts Ask or a founder goal
 * wrote, the details the waiting draft carries. */
export type Recipient = {
  id: string;
  name: string;
  headline: string;
  email?: Person["email"];
  /** Their company's site, so a never-contact domain covers them without an address. */
  website?: string | null;
};

/** What a journey's own actions need to work on the message being edited. */
export interface EditorContext {
  subject: string;
  body: string;
  draft: EmailDraft;
  busy: boolean;
  address: string | undefined;
  /** An approved send is waiting out the time to undo it. */
  holding: boolean;
  note: string | null;
  setNote: (note: string | null) => void;
  failure: Failure | null;
  /** Saves the text on screen; false when saving failed. */
  saveText: () => Promise<boolean>;
  writeAgain: () => Promise<void>;
  toGmailDrafts: () => Promise<boolean>;
  send: (to: string, allowRisky?: boolean) => boolean;
  schedule: (when: Date) => Promise<boolean>;
  cancelSchedule: () => Promise<void>;
}

/** What a journey that draws the whole message itself needs on top of the actions. */
export interface LetterContext extends EditorContext {
  setSubject: (subject: string) => void;
  setBody: (body: string) => void;
  person: Recipient;
  emailStatus: string | null | undefined;
  /** They are on the never-contact list: nothing to send or copy. */
  blocked: boolean;
}

/** Write, edit, save to Gmail drafts and send, all against the real API. */
export function LiveDraftEditor({
  personId,
  compact = false,
  recipient,
  autoWrite = false,
  actions,
  below,
  underRecipient,
  to,
  sequence = 0,
  writeHint,
  renderLetter,
}: {
  personId: string;
  compact?: boolean;
  /** Who it is to, when the people list does not know them (a founder's customer). */
  recipient?: Recipient;
  /** Writes the first draft by itself, once, when there is none. */
  autoWrite?: boolean;
  /** Replaces the buttons under the message with a journey's own. */
  actions?: (context: EditorContext) => ReactNode;
  /** Shown under the message. */
  below?: ReactNode;
  /** Shown under the "To" line, above the subject, such as a box to add their address. */
  underRecipient?: ReactNode;
  /** Replaces the "To" line, for a journey that shows who it goes to in its own way. */
  to?: ReactNode;
  /** 0 is the first message; 1 and up are follow-ups in the same thread. */
  sequence?: number;
  /** Replaces the line under "Write a draft". */
  writeHint?: string;
  /** Replaces the "To" line, fields and buttons of a written message with a journey's own. */
  renderLetter?: (context: LetterContext) => ReactNode;
}) {
  const people = usePeople();
  const review = useLiveReview();
  const { active } = useGoals();
  const meetGoalId = findsPeople(active?.journey) ? active?.id : undefined;
  const meetPeople = useMeetGoalPeople(meetGoalId);
  const finders = useEmailFinders(Boolean(meetGoalId));
  const meetPerson =
    meetPeople.status === "ready"
      ? uniquePeople(meetPeople.data).find((p) => p.id === personId)
      : undefined;
  const listed = people.status === "ready" ? people.data.find((p) => p.id === personId) : undefined;
  const waiting = review.items.find((d) => d.person_id === personId);
  const person: Recipient | undefined =
    recipient ??
    listed ??
    (waiting
      ? {
          id: personId,
          name: waiting.person_name,
          headline: waiting.person_title ?? waiting.company_name ?? waiting.company_domain ?? "",
        }
      : undefined);
  const {
    phase,
    steps,
    draft,
    error,
    failure,
    generate,
    save,
    toGmailDrafts,
    send,
    holding,
    schedule,
    cancelSchedule,
  } = useEmailDraft(personId, sequence);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const never = useNeverContact();
  const from = useFromAccount();
  const mailbox = useMailbox();
  const { settings, loading: settingsLoading } = useSettings();
  const automatic = settings?.sending_mode === "automatic";

  useEffect(() => {
    setSubject(draft?.subject ?? "");
    setBody(draft?.body ?? "");
  }, [draft]);

  const wrote = useRef(false);
  useEffect(() => {
    // In automatic mode writing can send, so it waits for the person to ask.
    if (!autoWrite || settingsLoading || automatic) return;
    if (wrote.current || phase !== "idle" || draft) return;
    wrote.current = true;
    void generate();
  }, [autoWrite, settingsLoading, automatic, phase, draft, generate]);

  const waitingForLists =
    (!recipient && (people.status === "loading" || !review.loaded)) ||
    Boolean(meetGoalId && meetPeople.status === "loading");
  if (waitingForLists || never.loading || phase === "loading") {
    return (
      <div role="status" aria-label="Loading the message" className="grid gap-4">
        <Skeleton className="h-4 w-56 max-w-full" />
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    );
  }
  if (!person) {
    return (
      <EmptyBlock
        title="We could not find that person"
        action={
          <Button href="/contacts" variant="quiet" size="sm">
            Open people
          </Button>
        }
      >
        Pick someone from your people list and write from their page.
      </EmptyBlock>
    );
  }

  const sent = Boolean(draft?.sentAt);
  const busy = phase === "writing" || phase === "saving" || phase === "sending";
  // Meet people: an address that bounced is no address, and without one no
  // message is written.
  const address = meetPerson ? (usableEmail(meetPerson) ?? undefined) : person.email?.address;
  const noEmail = Boolean(meetGoalId && !address);
  // Nothing that could reach them is offered: no send, Gmail draft, copy or mail app.
  const blocked = !sent && never.blocked(address, person.website);
  const contextFor = (current: EmailDraft): EditorContext => ({
    subject,
    body,
    draft: current,
    busy,
    address,
    holding,
    note,
    setNote,
    failure,
    saveText: () => save({ subject, body }),
    writeAgain: generate,
    toGmailDrafts,
    send,
    schedule,
    cancelSchedule,
  });

  return (
    <div
      className={compact ? "grid gap-6" : "grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"}
    >
      <div className="space-y-4">
        {renderLetter && draft
          ? null
          : (to ?? (
              <div className="text-sm text-ink">
                To <b>{person.name}</b>, {person.headline}.{" "}
                {address ? (
                  <span className="text-ink-muted">
                    {address} (
                    {describeEmailStatus(meetPerson?.email_status ?? person.email?.status).label})
                  </span>
                ) : meetGoalId ? null : (
                  <span className="text-ink-muted">
                    No email yet.{" "}
                    {listed ? (
                      <Link
                        href={`/contacts/${person.id}`}
                        className="underline underline-offset-4"
                      >
                        Look it up on their page
                      </Link>
                    ) : null}
                  </span>
                )}
              </div>
            ))}
        {underRecipient}
        {noEmail && meetPerson && meetGoalId ? (
          <EmailRuleBlock person={meetPerson} goalId={meetGoalId} finders={finders} />
        ) : null}
        {noEmail && !meetPerson && meetPeople.status === "error" ? (
          <Notice boxed>
            We could not check their email, so nothing is written yet.{" "}
            <button type="button" className="underline" onClick={meetPeople.reload}>
              Try again
            </button>
          </Notice>
        ) : null}
        {error ? (
          <Notice tone="error" boxed>
            {error}
          </Notice>
        ) : null}
        {phase === "writing" ? (
          <LiveSteps title={`Writing to ${person.name}`} steps={steps} working />
        ) : null}
        {sent ? (
          <Notice tone="neutral" boxed>
            Sent. This is exactly what went out.
          </Notice>
        ) : null}
        {automatic && !sent && !draft?.scheduledFor ? (
          <Notice tone="neutral" boxed>
            Automatic sending is on. If a new draft passes the checks it is sent a few minutes after
            it is written, and you can cancel or edit it before then.{" "}
            <Link href="/settings#sending" className="underline underline-offset-4">
              Change this in Settings
            </Link>
            .
          </Notice>
        ) : null}
        {blocked ? (
          <Notice tone="neutral" boxed>
            {person.name} is on your never-contact list, so there is nothing to send or copy.{" "}
            <Link href="/rules" className="underline underline-offset-4">
              Change the list
            </Link>
            .
          </Notice>
        ) : null}
        {!draft && noEmail ? null : !draft ? (
          <div>
            <Button size="sm" onClick={generate} disabled={busy || settingsLoading}>
              {phase === "writing" ? "Writing" : "Write a draft"}
            </Button>
            <p className="mt-2 text-sm text-ink-muted">
              {writeHint ??
                (meetGoalId
                  ? "The draft uses why this person fits and the page that names them."
                  : "The draft uses what was found about the company and this person.")}
              {automatic ? null : " You change it before anything goes out."}
            </p>
          </div>
        ) : renderLetter ? (
          <>
            {renderLetter({
              ...contextFor(draft),
              setSubject,
              setBody,
              person,
              emailStatus: meetPerson?.email_status ?? person.email?.status,
              blocked,
            })}
            {below}
            {draft.sendError ? (
              <Notice tone={draft.scheduledFor ? "neutral" : "error"} boxed>
                {draft.sendError}
              </Notice>
            ) : null}
          </>
        ) : (
          <>
            <div className="grid gap-3 rounded-lg border border-line p-4 shadow-sm">
              <Field label="Subject" htmlFor="msg-subject">
                <Input
                  id="msg-subject"
                  value={subject}
                  disabled={sent || holding}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </Field>
              <Field label="Message" htmlFor="msg-body">
                <Textarea
                  id="msg-body"
                  className="min-h-64"
                  value={body}
                  disabled={sent || holding}
                  onChange={(e) => {
                    setNote(null);
                    setBody(e.target.value);
                  }}
                />
              </Field>
              {!actions && !sent && !blocked && !holding ? (
                <div className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
                  {confirming ? (
                    <>
                      <Button
                        size="sm"
                        disabled={busy || !address || !subject.trim() || !body.trim()}
                        onClick={async () => {
                          setConfirming(false);
                          if (!(await save({ subject, body })) || !address) return;
                          send(address);
                        }}
                      >
                        Yes, send it
                      </Button>
                      <Button variant="quiet" size="sm" onClick={() => setConfirming(false)}>
                        Cancel
                      </Button>
                    </>
                  ) : !mailbox.loading && !mailbox.connected ? (
                    <Button size="sm" href="/settings#connections">
                      Connect Gmail to send
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={busy || !address || !mailbox.connected}
                      onClick={() => setConfirming(true)}
                    >
                      Send email
                    </Button>
                  )}
                  {address ? (
                    <SendLater
                      scheduledFor={draft.scheduledFor}
                      disabled={busy || !subject.trim() || !body.trim()}
                      onSchedule={async (when) => {
                        if (!(await save({ subject, body }))) return;
                        if (await schedule(when)) setNote(null);
                      }}
                      onCancel={cancelSchedule}
                    />
                  ) : null}
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={!body.trim()}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(body);
                        setNote("Copied.");
                      } catch {
                        setNote("Could not copy. Select the message and copy it yourself.");
                      }
                    }}
                  >
                    Copy
                  </Button>
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={busy}
                    onClick={async () => {
                      if (!(await save({ subject, body }))) return;
                      setNote((await toGmailDrafts()) ? "Saved to your Gmail drafts." : null);
                    }}
                  >
                    Save to Gmail drafts
                  </Button>
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={busy}
                    onClick={async () =>
                      setNote((await save({ subject, body })) ? "Draft saved." : null)
                    }
                  >
                    Save draft
                  </Button>
                  <Button variant="quiet" size="sm" disabled={busy} onClick={generate}>
                    Write it again
                  </Button>
                </div>
              ) : null}
              {!actions && confirming && !blocked && !holding ? (
                <p className="text-sm text-ink-muted">
                  Send this to <b className="break-all">{address}</b> {from}? You have a few seconds
                  to undo it.
                </p>
              ) : null}
              {!actions && note ? (
                <p role="status" className="text-sm text-ink-muted">
                  {note}
                </p>
              ) : null}
            </div>
            {actions && !blocked ? actions(contextFor(draft)) : null}
            {below}
            {draft.sendError ? (
              <Notice tone={draft.scheduledFor ? "neutral" : "error"} boxed>
                {draft.sendError}
              </Notice>
            ) : null}
          </>
        )}
      </div>
      {actions || renderLetter ? null : (
        <aside className="space-y-4 rounded-md border border-line p-4">
          <h2 className="font-display text-lg text-ink">Before you send</h2>
          <p className="text-sm text-ink-muted">
            {address
              ? `${describeEmailStatus(meetPerson?.email_status ?? person.email?.status).hint} Sends stop for people marked do not contact and for anyone you wrote to in the last 30 days.`
              : "Look up an address first. Nothing is guessed."}
          </p>
        </aside>
      )}
    </div>
  );
}

/** Pick a time for the draft to go out on its own; editing it takes the time back. */
export function SendLater({
  scheduledFor,
  disabled,
  onSchedule,
  onCancel,
  suggested = "",
}: {
  scheduledFor: string | null;
  disabled: boolean;
  /** A time already filled in, as the field holds it. Nothing is scheduled by it. */
  suggested?: string;
  onSchedule: (when: Date) => void;
  onCancel: () => void;
}) {
  const [when, setWhen] = useState(suggested);
  const from = useFromAccount();
  if (scheduledFor) {
    return (
      <div className="space-y-3">
        <Notice tone="neutral" boxed>
          Goes out {from} on {new Date(scheduledFor).toLocaleString()}. Editing it takes this back.{" "}
          <button type="button" className="underline underline-offset-4" onClick={onCancel}>
            Cancel the send
          </button>
        </Notice>
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Change the time" htmlFor="msg-send-at">
            <Input
              id="msg-send-at"
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
            />
          </Field>
          <Button
            variant="quiet"
            size="sm"
            disabled={disabled || !when}
            onClick={() => {
              onSchedule(new Date(when));
              setWhen("");
            }}
          >
            Move it
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-end gap-2">
      <Field label="Send later" htmlFor="msg-send-at">
        <Input
          id="msg-send-at"
          type="datetime-local"
          value={when}
          onChange={(e) => setWhen(e.target.value)}
        />
      </Field>
      <Button
        variant="quiet"
        size="sm"
        disabled={disabled || !when}
        onClick={() => onSchedule(new Date(when))}
      >
        Schedule it
      </Button>
      {suggested ? (
        <p className="w-full text-xs text-ink-muted">
          Nothing goes out until you press Schedule it. You can pick another time.
        </p>
      ) : null}
    </div>
  );
}
