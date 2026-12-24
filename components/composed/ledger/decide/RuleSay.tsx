"use client";

import { useCallback, useState } from "react";

import { LEVELS, readRule } from "@/lib/ledger/rules-preview";
import type { Rules } from "@/lib/ledger/rules-preview";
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

/** A rule in the person's own words. It moves a slider, or adds something to leave out. */
export function RuleSay({ rules }: { rules: Rules }) {
  const { pipeline, data } = usePipeline();
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState("");
  const hear = useCallback((heard: string) => setText(heard), []);
  const send = (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    const said = readRule(pipeline, text, rules.values);
    if (said.kind === "none") {
      setAnswer(
        "We could not turn that into a rule. Name one of the rules above, or say what to skip.",
      );
      return;
    }
    if (said.kind === "never") {
      setDraft(pipeline, {
        never: [...rules.never.filter((entry) => entry !== said.text), said.text],
      });
      setAnswer(`We now leave out: ${said.text}. Look at the list before you save.`);
    } else {
      setDraft(pipeline, {
        values: rules.values.map((old, at) => (at === said.index ? said.value : old)),
      });
      const name = data.rules.sliders[said.index]?.name ?? "";
      setAnswer(
        `${name}: ${(LEVELS[said.value - 1] ?? "").toLowerCase()}. Look at the list before you save.`,
      );
    }
    setText("");
  };
  return (
    <Section title="Or just say it">
      <form className="ask" onSubmit={send}>
        <input
          type="text"
          aria-label="Say your rule"
          autoComplete="off"
          placeholder={`For example: ${EXAMPLE[pipeline]}`}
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
