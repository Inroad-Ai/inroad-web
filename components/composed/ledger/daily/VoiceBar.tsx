"use client";

import { voiceWords } from "@/lib/ledger/task-voice";
import { openOverlay } from "@/lib/ledger/ui-store";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

export function VoiceBar({ today }: { today: number }) {
  const [title, text] = voiceWords(usePipeline().extras.talk, today);
  return (
    <section className="vbr">
      <div className="orb xs" aria-hidden="true" />
      <div>
        <b>{title}</b>
        <small>{text}</small>
      </div>
      <Button look="primary" icon="mic" onClick={() => openOverlay("voice")}>
        Start talking
      </Button>
    </section>
  );
}
