"use client";

import { useCallback, useState } from "react";

import { readOwnRule } from "@/lib/ledger/words-example";
import { changeWords } from "@/lib/ledger/words-store";
import type { Words } from "@/lib/ledger/words-store";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

const SAMPLE = "Always thank them at the end";

export function WordOwnRule({ words, thing }: { words: Words; thing: string }) {
  const { pipeline } = usePipeline();
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const hear = useCallback((heard: string) => setText(heard), []);
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    const said = text.trim();
    if (!said) return;
    const rule = said.charAt(0).toUpperCase() + said.slice(1);
    const read = readOwnRule(rule);
    setText("");
    if (read.avoid) {
      const { word } = read.avoid;
      const rest = words.avoid.filter((entry) => entry.word !== word);
      changeWords(pipeline, { avoid: [...rest, read.avoid] }, `Never says: ${word}`);
      setAnswer(`Added to the words to avoid: ${word}.`);
      return;
    }
    const own = [...words.own.filter((entry) => entry !== rule), rule];
    changeWords(pipeline, { own }, `Added: ${rule}`);
    setAnswer(
      read.thanks || read.firstName || read.line
        ? `Added. See it in the ${thing}.`
        : `Added. We follow it from the next ${thing} on. This example does not need it.`,
    );
  };
  return (
    <Section title="Add a rule in your words">
      <form className="ask" onSubmit={add}>
        <input
          type="text"
          aria-label="Your rule"
          autoComplete="off"
          placeholder="For example: never use the word synergy"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <SayButton sample={SAMPLE} onText={hear} />
        <Button type="submit" disabled={!text.trim()}>
          Add rule
        </Button>
      </form>
      <p className="fn" role="status">
        {answer}
      </p>
    </Section>
  );
}
