"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import type { FounderContact } from "@/lib/api-client/client";
import type { FounderReply } from "@/lib/api-client/founder-replies";
import { composeLink } from "@/lib/data/conversations";
import { gmailThreadLink } from "@/lib/founder/outreach";
import { proofLines } from "@/lib/founder/reply";

import { FounderReplySend } from "./FounderReplySend";
import { FounderSendLater } from "./FounderSendLater";

/** The reply as a letter. The founder reads or edits it, then sends it. */
export function FounderReplyLetter({
  goalId,
  contact,
  reply,
  text,
  onChange,
  picked,
  onPick,
}: {
  goalId: string;
  contact: FounderContact;
  reply: FounderReply;
  text: string;
  onChange: (text: string) => void;
  picked: string | null;
  onPick: (id: string | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const lines = editing ? null : proofLines(reply, text);
  const thread = contact.gmail_thread_id;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNote(thread ? "Copied. Paste it into the same email in Gmail." : "Copied.");
    } catch {
      setNote("Could not copy. Select the reply and copy it yourself.");
    }
  }

  return (
    <div className="rounded-card border border-line-strong bg-paper shadow-pop">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 text-sm">
        <span className="text-ink-muted">To</span>
        <span className="min-w-0 break-words font-sans-semibold text-ink">{contact.name}</span>
        {thread ? (
          <span className="ml-auto rounded-chip border border-line bg-surface-raised px-2 text-xs text-ink-muted">
            Same email thread
          </span>
        ) : null}
      </div>
      {lines ? (
        <div className="grid gap-2 px-3 py-4 text-base text-ink">
          {reply.greeting ? <p className="px-2">{reply.greeting}</p> : null}
          {lines.map((line, index) => (
            <p
              key={index}
              className={`whitespace-pre-line break-words rounded-sm px-2 py-1 ${
                line.basis && picked === line.basis ? "bg-accent/10" : ""
              }`}
            >
              {line.text}
              {line.basis ? (
                <button
                  type="button"
                  aria-pressed={picked === line.basis}
                  aria-label={`Show what this is based on, ${line.basis}`}
                  onClick={() => onPick(picked === line.basis ? null : line.basis)}
                  className="ml-2 h-6 min-w-6 rounded-chip bg-accent/10 px-1.5 text-xs font-sans-semibold text-accent"
                >
                  {line.basis}
                </button>
              ) : null}
            </p>
          ))}
        </div>
      ) : (
        <div className="px-4 py-3">
          <Textarea
            aria-label="Your reply"
            value={text}
            onChange={(event) => onChange(event.target.value)}
            className="min-h-48"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
        <FounderReplySend goalId={goalId} contact={contact} text={text} />
        <FounderSendLater goalId={goalId} contact={contact} text={text} />
        <Button type="button" variant="quiet" className="max-sm:h-11" onClick={() => void copy()}>
          Copy my answer
        </Button>
        <Button
          href={thread ? gmailThreadLink(thread) : composeLink(contact.email ?? null, text)}
          target="_blank"
          rel="noopener noreferrer"
          variant="quiet"
          className="max-sm:h-11"
        >
          Open in Gmail
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="ml-auto max-sm:h-11"
          onClick={() => setEditing((open) => !open)}
        >
          {editing ? "Done" : "Edit"}
        </Button>
        {note ? <Notice tone="neutral">{note}</Notice> : null}
      </div>
      <p className="border-t border-line px-5 py-3 text-sm text-ink-muted">
        Send it now or later. You can cancel a later one any time before it goes.
      </p>
    </div>
  );
}
