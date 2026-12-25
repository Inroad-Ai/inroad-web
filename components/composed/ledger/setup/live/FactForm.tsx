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
  const [empty, setEmpty] = useState(false);
  useEffect(() => field.current?.select(), []);
  /** Reads the field itself, so words that a browser or a tool filled in are saved too. */
  const save = () => {
    const next = field.current?.value.trim() ?? "";
    if (next) return onSave(next);
    setEmpty(true);
    field.current?.focus();
  };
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
          defaultValue={value}
          autoComplete="off"
          aria-invalid={empty}
          aria-describedby={empty ? `${id}-empty` : undefined}
          onChange={() => setEmpty(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) save();
            if (event.key === "Escape") onCancel();
          }}
        />
        {empty ? (
          <small id={`${id}-empty`} role="alert">
            Write something here, or press Cancel to keep what it was
          </small>
        ) : null}
        <div className="rw">
          <Button look="primary" onClick={save}>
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
