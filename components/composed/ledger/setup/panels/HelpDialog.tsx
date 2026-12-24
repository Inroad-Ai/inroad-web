"use client";

import { closeDialog } from "@/lib/ledger/ui-store";

import { Dialog } from "../../overlays/Dialog";
import { Button } from "../../ui/Button";

const ANSWERS = [
  ["How do I start?", "Say what you want in one line. Results appear while we read."],
  ["Do you send anything by yourselves?", "No. You read every message and press send."],
  [
    "Where do the facts come from?",
    "From public pages. Every line links to the page it came from.",
  ],
  ["Can I use a password?", "There is none. Use Google, or a link we email to you."],
] as const;

export function HelpDialog() {
  return (
    <Dialog
      title="Help"
      actions={
        <Button look="primary" data-autofocus="" onClick={closeDialog}>
          Got it
        </Button>
      }
    >
      {ANSWERS.map(([question, answer]) => (
        <span className="qa" key={question}>
          <b>{question}</b>
          {answer}
        </span>
      ))}
    </Dialog>
  );
}
