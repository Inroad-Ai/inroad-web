"use client";

import { useState } from "react";

import { Button } from "../ui/Button";

interface EditTextProps {
  label: string;
  value: string;
  /** Shown under the field, for example what to add. */
  hint?: string;
  onSave: (text: string) => void;
  onCancel: () => void;
}

/** Changes a piece of text where it stands. Ctrl and Enter saves, Esc leaves it as it was. */
export function EditText({ label, value, hint, onSave, onCancel }: EditTextProps) {
  const [text, setText] = useState(value);
  const save = () => (text.trim() ? onSave(text.trim()) : onCancel());
  return (
    <form
      className="edt"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <textarea
        aria-label={label}
        value={text}
        rows={Math.max(2, Math.ceil(text.length / 62))}
        autoFocus
        onFocus={(event) => {
          const end = event.currentTarget.value.length;
          event.currentTarget.setSelectionRange(end, end);
        }}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onCancel();
          }
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) save();
        }}
      />
      {hint ? <small>{hint}</small> : null}
      <div className="rw">
        <Button small look="primary" type="submit">
          Save this line
        </Button>
        <Button small onClick={onCancel}>
          Keep the old one
        </Button>
      </div>
    </form>
  );
}
