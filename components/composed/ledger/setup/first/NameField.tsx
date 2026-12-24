"use client";

import { useId, useState } from "react";

import { patchSetup } from "@/lib/ledger/setup-store";

import { Button } from "../../ui/Button";

/** Asked once, when we do not know how to sign. */
export function NameField({ onSave }: { onSave: () => void }) {
  const id = useId();
  const [value, setValue] = useState("");
  const save = () => {
    if (!value.trim()) return;
    patchSetup({ name: value.trim() });
    onSave();
  };
  return (
    <div className="nmx">
      <label htmlFor={id}>Your name, to sign it</label>
      <span className="nmr">
        <input
          id={id}
          className="in"
          placeholder="First and last name"
          autoComplete="name"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) save();
          }}
        />
        <Button disabled={!value.trim()} onClick={save}>
          Sign it
        </Button>
      </span>
    </div>
  );
}
