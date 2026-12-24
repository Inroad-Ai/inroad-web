"use client";

import { useEffect, useRef, useState } from "react";

import { letterText } from "@/lib/ledger/setup-letters";
import type { FinishedLetter } from "@/lib/ledger/setup-letters";

import type { First } from "./use-first";

/** The whole message as plain text. Every key press is saved. */
export function LetterEditor({ first, text }: { first: First; text: FinishedLetter }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(() => letterText(text));
  useEffect(() => {
    const box = field.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
  }, [value]);
  useEffect(() => field.current?.focus(), []);
  return (
    <div className="mb edb">
      <textarea
        ref={field}
        aria-label="Your message"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          first.patch({ edited: event.target.value, added: [] });
        }}
      />
    </div>
  );
}
