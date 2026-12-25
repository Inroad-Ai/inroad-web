"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { bodyText } from "@/lib/ledger/setup-letters";
import type { FinishedLetter } from "@/lib/ledger/setup-letters";

import type { First } from "./use-first";

/** The message as plain text. Every key press is saved. */
export function LetterEditor({
  first,
  text,
  end,
}: {
  first: First;
  text: FinishedLetter;
  /** The end of the message, which is not typed here. */
  end: ReactNode;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(() => bodyText(text));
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
      {end}
    </div>
  );
}
