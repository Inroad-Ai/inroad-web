"use client";

import { Button } from "../../ui/Button";
import { voiceStatus } from "../use-dictation";
import type { Voice } from "../use-dictation";
import { Wave } from "../Wave";

interface VoiceBoxProps {
  voice: Voice;
  onCancel: () => void;
  onUse: () => void;
}

/** Shows the words while the person speaks. */
export function VoiceBox({ voice, onCancel, onUse }: VoiceBoxProps) {
  return (
    <div className="bx vo" role="group" aria-label="Voice">
      <Wave moving={voice.phase === "listening"} />
      <p className="tx" aria-live="polite">
        {voice.words} <span className="fa">{voice.maybe}</span>
      </p>
      <div className="bb">
        <span className="mu">{voiceStatus(voice)}</span>
        <span className="gx" />
        <Button look="quiet" onClick={onCancel}>
          Cancel
        </Button>
        <Button look="primary" icon="check" disabled={!voice.words && !voice.maybe} onClick={onUse}>
          Use these words
        </Button>
      </div>
    </div>
  );
}
