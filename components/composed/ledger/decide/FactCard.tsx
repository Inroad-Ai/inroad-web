"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { Button } from "../ui/Button";

interface FactCardProps {
  text: string;
  from: string;
  wrong?: boolean;
  /** What the field holds when the person starts to change it. */
  editable?: string;
  onSave: (text: string) => void;
  children: (startEdit: () => void) => ReactNode;
}

/** One thing we know, with where it comes from. It is changed in place. */
export function FactCard({
  text,
  from,
  wrong = false,
  editable = text,
  onSave,
  children,
}: FactCardProps) {
  const [draft, setDraft] = useState<string | null>(null);
  if (draft !== null) {
    const next = draft.trim();
    return (
      <form
        className="knc"
        onSubmit={(event) => {
          event.preventDefault();
          if (next && next !== editable) onSave(next);
          setDraft(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setDraft(null);
        }}
      >
        <input
          className="in"
          type="text"
          autoFocus
          aria-label={`Change: ${text}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <small>What you write here always wins</small>
        <div>
          <Button small look="primary" type="submit" disabled={!next}>
            Save it
          </Button>
          <Button small look="quiet" onClick={() => setDraft(null)}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }
  return (
    <div className={`knc ${wrong ? "kwr" : ""}`}>
      <b>{text}</b>
      <small>{wrong ? "You said this is wrong. We do not use it" : from}</small>
      <div>{children(() => setDraft(editable))}</div>
    </div>
  );
}
