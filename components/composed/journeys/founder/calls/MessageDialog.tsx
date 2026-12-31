"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";

/** A short message the founder can change, then copy and send themself. */
export function MessageDialog({
  title,
  text,
  onClose,
}: {
  title: string;
  text: string;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(text);
  const [note, setNote] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setNote("Copied. Nothing is sent until you send it.");
    } catch {
      // Clipboard access can be refused; the words stay on screen to select.
      setNote("We could not copy it. Select the words and copy them.");
    }
  }

  return (
    <Modal open onClose={onClose} title={title}>
      <Textarea
        aria-label={title}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      {note ? (
        <Notice tone="neutral" className="mt-2">
          {note}
        </Notice>
      ) : null}
      <div className="mt-4 flex gap-2">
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
      </div>
    </Modal>
  );
}
