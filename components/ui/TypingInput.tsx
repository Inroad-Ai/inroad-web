"use client";

import { useState, type InputHTMLAttributes } from "react";

import { useTypingHint } from "@/hooks/useTypingHint";

import { Input } from "./Input";

/** A text field whose hint types out examples of what to write. `lead` stays put and only the
 * example after it changes. It is the field's placeholder, so typing replaces it at once. */
export function TypingInput({
  lead,
  examples,
  value,
  onFocus,
  onBlur,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "placeholder"> & {
  lead: string;
  /** Kept outside the component that draws this, so typing does not start over. */
  examples: readonly string[];
}) {
  const [focused, setFocused] = useState(false);
  const hint = useTypingHint(examples, !focused && !value);
  return (
    <Input
      {...props}
      value={value}
      placeholder={`${lead} ${focused ? examples[0] : hint}`}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
    />
  );
}
