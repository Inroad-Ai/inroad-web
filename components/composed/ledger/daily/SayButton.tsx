"use client";

import { IconButton } from "../ui/IconButton";

import { useDictation } from "./use-dictation";

interface SayButtonProps {
  /** What the preview hears, because it never opens the microphone. */
  sample: string;
  onText: (text: string) => void;
}

/** The microphone inside a text field. The words land in the field, ready to change. */
export function SayButton({ sample, onText }: SayButtonProps) {
  const { listening, toggle } = useDictation(sample, onText);
  return (
    <IconButton
      icon={listening ? "stop" : "mic"}
      label={listening ? "Stop listening" : "Say it instead"}
      aria-pressed={listening}
      className={listening ? "hearing" : ""}
      onClick={toggle}
    />
  );
}
