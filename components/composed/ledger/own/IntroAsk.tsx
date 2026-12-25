"use client";

import { useRef, useState } from "react";

import { changeIntro, introKey, introStore } from "@/lib/ledger/own-intro";
import type { Intro } from "@/lib/ledger/own-intro";
import { showToast } from "@/lib/ledger/ui-store";

import { useListen } from "../ask/use-listen";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

interface IntroAskProps {
  intro: Intro;
  /** True when this version has the person's own changes. */
  changed: boolean;
  onChange: (part: Partial<Intro>) => void;
}

/** One line to say what should be different. The words above change right away. */
export function IntroAsk({ intro, changed, onChange }: IntroAskProps) {
  const [typed, setTyped] = useState("");
  const [answer, setAnswer] = useState("");
  const box = useRef<HTMLInputElement>(null);
  const { state, words, start, stop } = useListen(setTyped);
  const listening = state === "listening";
  const send = () => {
    if (!typed.trim()) {
      setAnswer("Write what to change first. For example: shorter, or do not mention Karachi.");
      box.current?.focus();
      return;
    }
    const { text, length, tone, said } = changeIntro(intro, typed);
    const before = introStore.get();
    if (text === undefined && length === undefined && tone === undefined) {
      setAnswer(said);
      return;
    }
    onChange({
      length: length ?? intro.length,
      tone: tone ?? intro.tone,
      own: text === undefined ? intro.own : { ...intro.own, [introKey(intro)]: text },
    });
    setAnswer("");
    setTyped("");
    showToast(said, () => introStore.set(before));
  };
  const reset = () => {
    const own = { ...intro.own };
    delete own[introKey(intro)];
    onChange({ own });
  };
  return (
    <>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <label className="sr" htmlFor="intro-change">
          Say what to change
        </label>
        <input
          id="intro-change"
          ref={box}
          type="text"
          value={listening ? words : typed}
          placeholder={
            listening ? "Listening" : "Say what to change, for example: do not mention Karachi"
          }
          onChange={(event) => setTyped(event.target.value)}
        />
        <IconButton
          icon={listening ? "stop" : "mic"}
          label={listening ? "Stop listening" : "Say it instead"}
          onClick={listening ? stop : start}
        />
        <Button type="submit">Change it</Button>
      </form>
      <p className="fn" role="status">
        {answer || (state === "off" ? "We cannot hear you in this browser. Type it instead." : "")}
      </p>
      {changed ? (
        <Button small look="quiet" icon="undo" onClick={reset}>
          Go back to our words
        </Button>
      ) : null}
    </>
  );
}
