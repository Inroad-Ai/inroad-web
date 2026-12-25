"use client";

import { useState } from "react";

import { signAs } from "@/lib/ledger/setup-sign";

import { Button } from "../../ui/Button";

/** Asked once, when we do not know how to sign. */
export function NameField({ onSave }: { onSave: () => void }) {
  const [value, setValue] = useState("");
  const save = () => {
    if (!value.trim()) return;
    signAs(value.trim());
    onSave();
  };
  return (
    <div className="nmx">
      <label htmlFor="setup-name">Your name, to sign it</label>
      <span className="nmr">
        <input
          id="setup-name"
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
