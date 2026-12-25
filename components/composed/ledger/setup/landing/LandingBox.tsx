"use client";

import type { FormEvent } from "react";

import { INFO } from "@/lib/ledger/data";
import type { PipelineKey } from "@/lib/ledger/types";

import { Button } from "../../ui/Button";
import { IconButton } from "../../ui/IconButton";
import { useDictation, voiceStatus } from "../use-dictation";
import { usePhone } from "../use-phone";
import { Wave } from "../Wave";

/** The long hint is cut off on a phone. */
const SHORT: Record<PipelineKey, string> = {
  find: "What do you sell?",
  job: "Which role, and where?",
  meet: "Who do you want to meet?",
  map: "Which industry?",
};

/** The box on the landing page: type or say what you want, then go on. */
export function LandingBox({
  pipeline,
  text,
  onText,
  onGo,
}: {
  pipeline: PipelineKey;
  text: string;
  onText: (text: string) => void;
  onGo: () => void;
}) {
  const { placeholder, example, go } = INFO[pipeline];
  const phone = usePhone();
  const { voice, open, start, cancel, take } = useDictation(example);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onGo();
  };
  if (open)
    return (
      <div className="lbx lvo" role="group" aria-label="Voice">
        <Wave small moving={voice.phase === "listening"} />
        <p aria-live="polite">
          {voice.words} <span className="fa">{voice.maybe}</span>
          <small>{voiceStatus(voice)}</small>
        </p>
        <Button look="quiet" onClick={cancel}>
          Cancel
        </Button>
        <Button
          look="primary"
          disabled={!voice.words && !voice.maybe}
          onClick={() => onText(take())}
        >
          Use these words
        </Button>
      </div>
    );
  return (
    <>
      <form className="lbx" onSubmit={submit}>
        <label className="sr" htmlFor="landing-goal">
          What do you want
        </label>
        <input
          id="landing-goal"
          placeholder={phone ? SHORT[pipeline] : placeholder}
          value={text}
          autoComplete="off"
          onChange={(event) => onText(event.target.value)}
        />
        <IconButton icon="mic" label="Say it instead" className="sq" onClick={start} />
        <Button look="primary" type="submit">
          {go}
        </Button>
      </form>
      {voice.phase === "blocked" || voice.phase === "quiet" ? (
        <p className="fn" role="status">
          {voice.phase === "blocked"
            ? "Your browser blocked the microphone. Allow it from the address bar, or type."
            : "We did not hear anything. Press the microphone to try again."}
        </p>
      ) : null}
    </>
  );
}
