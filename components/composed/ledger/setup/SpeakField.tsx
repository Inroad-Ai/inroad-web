"use client";

import { useId } from "react";
import type { ReactNode } from "react";

import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

import { useDictation, voiceStatus } from "./use-dictation";
import type { Voice } from "./use-dictation";
import { Wave } from "./Wave";

interface SpeakFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  /** Shown being spoken when the browser cannot listen. */
  example: string;
  action: ReactNode;
  voice?: Voice;
  autoFocus?: boolean;
}

/** One line that can be typed or spoken. */
export function SpeakField(props: SpeakFieldProps) {
  const { label, placeholder, value, onChange, onSubmit, example, action, voice: first } = props;
  const id = useId();
  const { voice, open, start, cancel, take } = useDictation(example, first);
  return (
    <>
      <div className="ask">
        {open ? (
          <>
            <Wave small moving={voice.phase === "listening"} />
            <span className="tx2" aria-live="polite">
              {voice.words} <span className="fa">{voice.maybe}</span>
              {voice.phase === "asking" ? <span className="fa">{voiceStatus(voice)}</span> : null}
            </span>
            <IconButton icon="x" label="Stop listening" onClick={cancel} />
            <Button
              disabled={!voice.words && !voice.maybe}
              onClick={() => {
                const said = take();
                onChange(said);
                onSubmit(said);
              }}
            >
              Use this
            </Button>
          </>
        ) : (
          <>
            <label className="sr" htmlFor={id}>
              {label}
            </label>
            <input
              id={id}
              placeholder={placeholder}
              value={value}
              data-autofocus={props.autoFocus ? "" : undefined}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) onSubmit(value);
              }}
            />
            <IconButton icon="mic" label="Say it instead" onClick={start} />
            {action}
          </>
        )}
      </div>
      {open && voice.example ? <p className="fn vnote">{voiceStatus(voice)}</p> : null}
      {voice.phase === "blocked" ? (
        <p className="fn vnote" role="status">
          Your browser blocked the microphone. Allow it from the address bar, or type.
        </p>
      ) : null}
      {voice.phase === "quiet" ? (
        <p className="fn vnote" role="status">
          We did not hear anything. Press the microphone to try again.
        </p>
      ) : null}
    </>
  );
}
