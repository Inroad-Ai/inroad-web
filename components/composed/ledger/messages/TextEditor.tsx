"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { Button } from "../ui/Button";

const LINE = 24;
const LETTERS_IN_LINE = 72;

interface TextEditorProps {
  text: string;
  signature: string;
  head: ReactNode;
  onSave: (text: string) => void;
  onCancel: () => void;
}

/** A message as plain text to type in. The name at the end stays as it is. */
export function TextEditor({ text: start, signature, head, onSave, onCancel }: TextEditorProps) {
  const [text, setText] = useState(start);
  const rows = text
    .split("\n")
    .reduce((sum, part) => sum + Math.max(1, Math.ceil(part.length / LETTERS_IN_LINE)), 1);
  return (
    <form
      className="ml"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(text);
      }}
    >
      {head}
      <div className="mb">
        <textarea
          className="mtx"
          aria-label="Message"
          autoFocus
          style={{ minHeight: rows * LINE }}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onCancel();
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) onSave(text);
          }}
        />
        <p>{signature}</p>
      </div>
      <div className="mf">
        <Button look="primary" icon="check" type="submit" disabled={!text.trim()}>
          Save the text
        </Button>
        <Button look="quiet" onClick={onCancel}>
          Cancel
        </Button>
        <span className="gx" />
        <small className="mu">An empty line starts a new part</small>
      </div>
    </form>
  );
}
