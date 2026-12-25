"use client";

import { useCallback, useState } from "react";

import { LEVELS } from "@/lib/ledger/rules-preview";
import type { Rules } from "@/lib/ledger/rules-preview";
import { answerFor, readRules } from "@/lib/ledger/rules-say";
import { setDraft } from "@/lib/ledger/rules-store";
import type { PipelineKey } from "@/lib/ledger/types";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

const EXAMPLE: Record<PipelineKey, string> = {
  find: "hotels are not worth it",
  job: "small teams matter most",
  meet: "skip people who sell courses",
  map: "ignore news",
};

/** Short enough for a phone. */
const SHORT: Record<PipelineKey, string> = {
  find: "Hotels are not worth it",
  job: "Small teams matter most",
  meet: "Skip course sellers",
  map: "Ignore news",
};

/** Rules in the person's own words. Each part moves a slider, or adds something to leave out. */
export function RuleSay({ rules }: { rules: Rules }) {
  const { pipeline, data } = usePipeline();
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const hear = useCallback((heard: string) => setText(heard), []);
  const send = (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    const names = data.rules.sliders.map((slider) => slider.name);
    const said = readRules(pipeline, text, rules.values, names);
    setAnswer(answerFor(said, LEVELS, rules.never, EXAMPLE[pipeline]));
    if (!said.steps.length) return;
    const values = [...rules.values];
    const known = new Set(rules.never.map((entry) => entry.toLowerCase()));
    const never = [...rules.never];
    const letIn = new Set(rules.letIn);
    for (const step of said.steps) {
      if (step.kind === "slider") values[step.index] = step.value;
      else if (step.kind === "in") letIn.add(step.text);
      else if (!known.has(step.text.toLowerCase())) {
        known.add(step.text.toLowerCase());
        never.push(step.text);
      }
    }
    setDraft(pipeline, {
      values,
      never,
      letIn: [...letIn],
      keptOut: rules.keptOut.filter((name) => !letIn.has(name)),
    });
    setText("");
  };
  return (
    <Section title="Or just say it">
      <form className="ask" onSubmit={send}>
        <input
          type="text"
          aria-label="Say your rule"
          autoComplete="off"
          placeholder={SHORT[pipeline]}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <SayButton sample={EXAMPLE[pipeline]} onText={hear} />
        <Button type="submit" disabled={!text.trim()}>
          Try it
        </Button>
      </form>
      <p className="fn" role="status">
        {answer}
      </p>
    </Section>
  );
}
