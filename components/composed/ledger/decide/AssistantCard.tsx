"use client";

import type { PipelineKey } from "@/lib/ledger/types";
import { openPanel } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";
import { assistantStore } from "@/lib/ledger/work-assistant";

import { usePipeline } from "../shell/PipelineContext";
import { useFirstDay } from "../shell/use-first-day";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

const TALK: Record<PipelineKey, { ask: string; answer: string }> = {
  find: {
    ask: "Who answered me this week?",
    answer: "Priya Raman, today at 08:02. They ask for a price.",
  },
  job: {
    ask: "Which job closes first?",
    answer: "Clover Studio, on Wednesday. Your note is ready.",
  },
  meet: { ask: "Who do I owe a reply?", answer: "Daniel Osei. They offer two times." },
  map: {
    ask: "What changed since Friday?",
    answer: "Three companies now charge for each patient.",
  },
};

export function AssistantCard() {
  const { pipeline, info } = usePipeline();
  const { fresh } = useFirstDay();
  const { items } = useWork();
  const talk = fresh
    ? {
        ask: `How many ${info.unit} did you find today?`,
        answer: `${items.length}.${items[0] ? ` ${items[0].name} is the first one.` : ""}`,
      }
    : TALK[pipeline];
  const { connected } = useStore(assistantStore);
  return (
    <Section title="Use InRoad inside your AI assistant">
      <p className="mu">
        Ask Claude or ChatGPT about your {info.unit}. It reads your list and writes nothing without
        you.
      </p>
      <div className="chm">
        <p className="me">{talk.ask}</p>
        <p>{talk.answer}</p>
      </div>
      <div className="rw">
        {connected ? (
          <Button small icon="check" onClick={() => openPanel("cl")}>
            Your assistant is connected
          </Button>
        ) : (
          <>
            <Button small look="primary" onClick={() => openPanel("cl")}>
              Connect Claude
            </Button>
            <Button small onClick={() => openPanel("cl")}>
              Connect ChatGPT
            </Button>
          </>
        )}
      </div>
    </Section>
  );
}
