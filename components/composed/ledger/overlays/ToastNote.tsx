"use client";

import { useEffect, useState } from "react";

import { hideToast } from "@/lib/ledger/ui-store";

interface ToastNoteProps {
  text: string;
  time: number;
  undo?: () => void;
}

/** Waits while the pointer or the keyboard is on it, so Undo never slips away. */
export function ToastNote({ text, time, undo }: ToastNoteProps) {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const timer = window.setTimeout(hideToast, time);
    return () => window.clearTimeout(timer);
  }, [held, time]);
  return (
    <div
      className="tst"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span>{text}</span>
      {undo ? (
        <button
          type="button"
          onClick={() => {
            undo();
            hideToast();
          }}
        >
          Undo
        </button>
      ) : null}
    </div>
  );
}
