"use client";

import { TONES } from "@/lib/ledger/words-example";
import type { Tone } from "@/lib/ledger/words-example";
import { changeWords } from "@/lib/ledger/words-store";
import type { Words } from "@/lib/ledger/words-store";

import { usePipeline } from "../shell/PipelineContext";
import { Section } from "../ui/Section";

const ABOUT: Record<Tone, string> = {
  "Like me": "Like me: learnt from 6 messages you changed",
  Friendly: "Friendly: a warm hello and a kind last line.",
  Direct: "Direct: no hello, straight to the point.",
  Formal: "Formal: full names and polite questions.",
};

export function WordTone({ words }: { words: Words }) {
  const { pipeline } = usePipeline();
  const pasted = words.pasted
    ? ` and ${words.pasted} ${words.pasted === 1 ? "email" : "emails"} you pasted.`
    : ".";
  return (
    <Section title="How it sounds">
      <div className="cks" role="group" aria-label="How it sounds">
        {TONES.map((tone) => (
          <button
            key={tone}
            type="button"
            className={`ck ${tone === words.tone ? "on" : ""}`}
            aria-pressed={tone === words.tone}
            onClick={() => changeWords(pipeline, { tone }, `It sounds: ${tone.toLowerCase()}`)}
          >
            {tone}
          </button>
        ))}
      </div>
      <p className="fn">
        {ABOUT[words.tone]}
        {words.tone === "Like me" ? pasted : ""}
      </p>
    </Section>
  );
}
