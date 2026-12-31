"use client";

import { Fragment, useEffect, useState } from "react";

import {
  SendLater,
  type LetterContext,
} from "@/components/composed/journeys/messages/LiveDraftEditor";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Ic } from "@/components/ui/kit";
import { Menu } from "@/components/ui/Menu";
import { Textarea } from "@/components/ui/Textarea";
import { useSuggestedSendTime } from "@/hooks/useSuggestedSendTime";
import { useFromAccount, useMailbox } from "@/lib/data/sending";
import { linesOf, marksFor, isNothing, type Proof } from "@/lib/data/meet-message";
import { describeEmailStatus } from "@/lib/email-trust";

import { TAG, type ProofCard } from "./MeetProofs";
import { MeetSoundChange } from "./MeetSoundChange";
import { ProofUnder } from "./ProofUnder";

export type TaggedProof = Proof & { tag: string };

/** One message as a letter: who it goes to, the subject, the text and what to do. */
export function MeetLetter({
  context,
  goalId,
  proofs,
  cards,
  selected,
  onSelect,
  onUsed,
}: {
  context: LetterContext;
  goalId: string;
  proofs: TaggedProof[];
  /** The same proofs as they are shown, with where each one comes from. */
  cards: ProofCard[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** Tells which proofs the text on screen uses. */
  onUsed: (ids: string) => void;
}) {
  const { person, draft, subject, body, address, holding, busy, blocked, note, setNote } = context;
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const suggested = useSuggestedSendTime();
  const [later, setLater] = useState(suggested !== "");
  const from = useFromAccount();
  const mailbox = useMailbox();
  const sent = Boolean(draft.sentAt);
  const locked = sent || holding;
  const lines = linesOf(body);
  const marks = marksFor(lines, proofs);
  const used = [...new Set(marks.flat())].join(" ");
  useEffect(() => onUsed(used), [used, onUsed]);

  // No email, no letter: the block above says how to get one.
  if (!address && !sent) return null;

  const tagOf = (id: string) => proofs.find((p) => p.id === id)?.tag;
  const empty = !subject.trim() || !body.trim();

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the message and copy it yourself.");
    }
  }

  return (
    <div className="grid grid-cols-1 min-w-0 gap-5">
      <div className="min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-sm">
        <div className="border-b border-line px-5 py-4 text-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="w-16 text-ink-muted max-sm:w-auto">To</span>
            <b className="text-ink">{person.name}</b>
            {isNothing(person.headline) ? null : (
              <span className="text-ink-muted">{person.headline}</span>
            )}
            <span className="flex-1 max-sm:hidden" />
            {address ? (
              <Badge tone="teal">{describeEmailStatus(context.emailStatus).label}</Badge>
            ) : null}
          </div>
          {address ? (
            <div className="mt-1.5 flex gap-3">
              <span className="w-16 shrink-0 max-sm:hidden" />
              <p className="min-w-0 break-all text-ink-muted">{address}</p>
            </div>
          ) : null}
        </div>

        {editing && !locked ? (
          <div className="grid gap-3 px-5 py-4">
            <Field label="Subject" htmlFor="msg-subject">
              <Input
                id="msg-subject"
                value={subject}
                onChange={(e) => context.setSubject(e.target.value)}
              />
            </Field>
            <Field label="Message" htmlFor="msg-body">
              <Textarea
                id="msg-body"
                className="min-h-64"
                value={body}
                onChange={(e) => {
                  setNote(null);
                  context.setBody(e.target.value);
                }}
              />
            </Field>
          </div>
        ) : (
          <>
            <div className="flex gap-3 border-b border-line px-5 py-3 text-sm">
              <span className="w-16 shrink-0 text-ink-muted max-sm:w-auto">Subject</span>
              <b className="min-w-0 break-words text-ink">{subject}</b>
            </div>
            <div className="grid gap-2 px-3 py-4 text-sm text-ink">
              {lines.map((line, index) => {
                const ids = marks[index] ?? [];
                if (ids.length === 0) {
                  return (
                    <p key={index} className="break-words px-2 py-1">
                      {line}
                    </p>
                  );
                }
                const on = ids.includes(selected ?? "");
                const proof = on ? cards.find((card) => card.id === selected) : undefined;
                return (
                  <Fragment key={index}>
                    <button
                      type="button"
                      aria-pressed={on}
                      data-uses={ids.join(" ")}
                      onClick={() => onSelect(ids[0]!)}
                      className={`w-full break-words rounded-sm px-2 py-1.5 max-sm:min-h-11 ${
                        on ? "bg-accent-subtle" : "hover:bg-surface-raised"
                      }`}
                    >
                      {line}{" "}
                      {ids.map((id) => (
                        <span key={id} className={`ml-1 ${TAG}`}>
                          {tagOf(id)}
                        </span>
                      ))}
                    </button>
                    {proof ? <ProofUnder card={proof} /> : null}
                  </Fragment>
                );
              })}
            </div>
          </>
        )}

        {sent || blocked || holding ? null : (
          <div className="grid gap-3 border-t border-line px-5 py-4">
            {/* On a phone the send button has its own line and the rest share the next. */}
            <div className="flex flex-wrap items-center gap-2 max-sm:[&>a]:w-full max-sm:[&>button]:grow max-sm:[&>button[data-main]]:w-full">
              {confirming ? (
                <>
                  <Button
                    data-main=""
                    disabled={busy || !address || empty}
                    onClick={async () => {
                      setConfirming(false);
                      if (!(await context.saveText()) || !address) return;
                      context.send(address);
                    }}
                  >
                    Yes, send it
                  </Button>
                  <Button
                    variant="quiet"
                    className="border-solid"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </Button>
                </>
              ) : !mailbox.loading && !mailbox.connected ? (
                <Button icon={<Ic n="send" />} href="/settings#connections">
                  Connect Gmail to send
                </Button>
              ) : (
                <Button
                  data-main=""
                  icon={<Ic n="send" />}
                  disabled={busy || !address || !mailbox.connected}
                  onClick={() => setConfirming(true)}
                >
                  Send email
                </Button>
              )}
              {draft.scheduledFor ? null : (
                <Button
                  variant="quiet"
                  className="border-solid"
                  icon={<Ic n="clock" />}
                  aria-expanded={later}
                  onClick={() => setLater((on) => !on)}
                >
                  Send later
                </Button>
              )}
              <Button
                variant="quiet"
                className="border-solid"
                icon={<Ic n="copy" />}
                disabled={!body.trim()}
                onClick={() => void copy()}
              >
                Copy
              </Button>
              <span className="flex-1 max-sm:hidden" />
              <Button variant="ghost" icon={<Ic n="pen" />} onClick={() => setEditing((on) => !on)}>
                {editing ? "Done" : "Edit"}
              </Button>
              <Menu
                label="More for this message"
                trigger="More"
                disabled={busy}
                triggerClassName="inline-flex h-10 items-center rounded-sm border border-solid border-line-strong bg-surface px-3 text-sm text-ink disabled:opacity-50 max-sm:h-11"
                items={[
                  {
                    key: "gmail",
                    label: "Save to Gmail drafts",
                    onSelect: async () => {
                      if (!(await context.saveText())) return;
                      setNote(
                        (await context.toGmailDrafts()) ? "Saved to your Gmail drafts." : null,
                      );
                    },
                  },
                  {
                    key: "save",
                    label: "Save draft",
                    onSelect: async () =>
                      setNote((await context.saveText()) ? "Draft saved." : null),
                  },
                  {
                    key: "again",
                    label: "Write it again",
                    onSelect: () => {
                      setEditing(false);
                      void context.writeAgain();
                    },
                  },
                ]}
              />
            </div>
            {confirming ? (
              <p className="text-sm text-ink-muted">
                Send this to <b className="break-all">{address}</b> {from}? You have a few seconds
                to undo it.
              </p>
            ) : null}
            {later || draft.scheduledFor ? (
              <SendLater
                scheduledFor={draft.scheduledFor}
                suggested={suggested}
                disabled={busy || empty}
                onSchedule={async (when) => {
                  if (!(await context.saveText())) return;
                  if (await context.schedule(when)) setNote(null);
                }}
                onCancel={context.cancelSchedule}
              />
            ) : null}
            {note ? (
              <p role="status" className="text-sm text-ink-muted">
                {note}
              </p>
            ) : null}
          </div>
        )}
      </div>

      {sent || blocked || holding ? null : (
        <MeetSoundChange
          goalId={goalId}
          personId={person.id}
          onKeep={(text) => {
            context.setBody(text);
            setNote("Changed here. It is saved when you send it or save the draft.");
          }}
        />
      )}
    </div>
  );
}
