"use client";

import { useEffect, useRef } from "react";

import { showToast } from "@/lib/ledger/ui-store";

import { useListen } from "../ask/use-listen";
import { IconButton } from "../ui/IconButton";

import { useDictation } from "./use-dictation";

interface SayButtonProps {
  /** Written into the field, and named as an example, when we cannot hear the person. */
  sample: string;
  onText: (text: string) => void;
}

/** The microphone inside a text field. The words land in the field, ready to change. */
export function SayButton({ sample, onText }: SayButtonProps) {
  const example = useDictation(sample, onText);
  const { state, words, start, stop } = useListen(onText);
  const hearing = state === "listening";
  const asked = useRef(false);
  const write = useRef(onText);
  const showExample = useRef(() => {});
  useEffect(() => {
    write.current = onText;
    showExample.current = () => {
      showToast("We cannot hear you here, so this is an example", () => onText(""));
      example.toggle();
    };
  });
  useEffect(() => {
    if (hearing && words) write.current(words);
  }, [hearing, words]);
  useEffect(() => {
    if (state !== "off" || !asked.current) return;
    asked.current = false;
    showExample.current();
  }, [state]);

  const press = () => {
    if (hearing) stop();
    else if (example.listening) example.toggle();
    else if (state === "off") showExample.current();
    else {
      asked.current = true;
      start();
    }
  };
  const busy = hearing || example.listening;
  return (
    <IconButton
      icon={busy ? "stop" : "mic"}
      label={hearing ? "Stop listening" : busy ? "Stop the example" : "Say it instead"}
      aria-pressed={busy}
      className={busy ? "hearing" : ""}
      onClick={press}
    />
  );
}
