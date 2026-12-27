"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { composeLink } from "@/lib/data/conversations";

/** Her answer as a letter. She edits it, then sends it from her own mail. */
export function ReplyLetter({
  name,
  email,
  thread,
  text,
  onChange,
  onDone,
}: {
  name: string;
  email: string | null;
  /** The Gmail thread of her first message, when known. */
  thread: string | undefined;
  text: string;
  onChange: (text: string) => void;
  /** She left the text, so it can be saved. */
  onDone: () => void;
}) {
  const [note, setNote] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the reply and copy it yourself.");
    }
  }

  return (
    <div className="rounded-card border border-line-strong bg-paper shadow-pop">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3 text-sm">
        <span className="text-ink-muted">To</span>
        <span className="font-sans-semibold text-ink">{name}</span>
        {thread ? (
          <span className="ml-auto rounded-chip border border-line bg-surface-raised px-2 text-xs text-ink-muted">
            Same email thread
          </span>
        ) : null}
      </div>
      <textarea
        aria-label="Your reply"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onDone}
        className="block min-h-48 w-full resize-y bg-transparent px-5 py-4 text-base text-ink"
      />
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
        <Button type="button" className="max-sm:h-11" onClick={() => void copy()}>
          Copy my answer
        </Button>
        <Button
          href={
            thread ? `https://mail.google.com/mail/u/0/#all/${thread}` : composeLink(email, text)
          }
          target="_blank"
          rel="noopener noreferrer"
          variant="quiet"
          className="border-solid max-sm:h-11"
        >
          Open in Gmail
        </Button>
        {thread ? <p className="text-sm text-ink-muted">Copy it, then paste it in Gmail.</p> : null}
        {note ? <Notice tone="neutral">{note}</Notice> : null}
      </div>
    </div>
  );
}
