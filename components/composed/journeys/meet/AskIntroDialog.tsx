"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import { TextLink } from "@/components/ui/TextLink";
import { askText, firstNameOf } from "@/lib/data/connections-view";

/** A short note asking someone she met for an introduction. It sends nothing. */
export function AskIntroDialog({
  viaId,
  viaName,
  toName,
  onClose,
}: {
  viaId: string;
  viaName: string;
  toName: string;
  onClose: () => void;
}) {
  const [text, setText] = useState(() => askText(viaName, toName));
  const [note, setNote] = useState<string | null>(null);
  const via = firstNameOf(viaName);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNote("Copied.");
    } catch {
      setNote("Could not copy. Select the words and copy them yourself.");
    }
  }

  return (
    <Modal open onClose={onClose} title={`Ask ${via} to introduce you`}>
      <p className="mb-3 text-sm text-ink-muted">
        Change anything you like. Nothing is sent from here.
      </p>
      <Textarea
        aria-label={`Your note to ${via}`}
        autoFocus
        className="min-h-48"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" className="max-sm:h-11" onClick={() => void copy()}>
          Copy
        </Button>
        <Button
          type="button"
          variant="quiet"
          className="border-solid max-sm:h-11"
          onClick={onClose}
        >
          Close
        </Button>
        <TextLink href={`/conversations/${viaId}`} className="text-sm">
          Open your conversation with {via}
        </TextLink>
      </div>
      {note ? (
        <Notice tone="neutral" className="mt-3">
          {note}
        </Notice>
      ) : null}
    </Modal>
  );
}
