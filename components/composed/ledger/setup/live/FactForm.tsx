"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Button } from "../../ui/Button";

interface FactFormProps {
  label: string;
  value: string;
  onSave: (value: string) => void;
  onCancel: () => void;
}

export function FactForm({ label, value, onSave, onCancel }: FactFormProps) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value);
  useEffect(() => field.current?.select(), []);
  return (
    <div className="ed">
      <dt>
        <label htmlFor={id}>{label}</label>
      </dt>
      <dd>
        <input
          id={id}
          ref={field}
          className="in"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) onSave(text);
            if (event.key === "Escape") onCancel();
          }}
        />
        <div className="rw">
          <Button look="primary" disabled={!text.trim()} onClick={() => onSave(text)}>
            Save and update results
          </Button>
          <Button look="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </dd>
    </div>
  );
}
