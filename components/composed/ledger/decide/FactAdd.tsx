"use client";

import { useCallback, useState } from "react";

import { changeFacts } from "@/lib/ledger/facts-link";
import { addFact } from "@/lib/ledger/knows-store";
import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";

const SAMPLE: Record<PipelineKey, string> = {
  find: "We answer every customer within one hour",
  job: "I can start in June",
  meet: "I am in Berlin in March",
  map: "I look at health apps for families first",
};

/** Short enough for a phone. */
const SHORT: Record<PipelineKey, string> = {
  find: "We reply in an hour",
  job: "I can start in June",
  meet: "In Berlin in March",
  map: "I like family apps",
};

export function FactAdd({ onDone }: { onDone: () => void }) {
  const { pipeline } = usePipeline();
  const [text, setText] = useState("");
  const hear = useCallback((heard: string) => setText(heard), []);
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const said = text.trim();
    if (!said) return;
    const { undo } = changeFacts(pipeline, () =>
      addFact(pipeline, said.charAt(0).toUpperCase() + said.slice(1)),
    );
    showToast("Added. We use it from now on", undo);
    onDone();
  };
  return (
    <form
      className="ask kna"
      onSubmit={add}
      onKeyDown={(event) => {
        if (event.key === "Escape") onDone();
      }}
    >
      <input
        type="text"
        aria-label="Something we should know"
        autoFocus
        autoComplete="off"
        placeholder={SHORT[pipeline]}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <SayButton sample={SAMPLE[pipeline]} onText={hear} />
      <Button look="primary" type="submit" disabled={!text.trim()}>
        Add it
      </Button>
      <Button look="quiet" onClick={onDone}>
        Cancel
      </Button>
    </form>
  );
}
