"use client";

import { useCallback, useState } from "react";

import type { PipelineKey } from "@/lib/ledger/types";
import { showToast } from "@/lib/ledger/ui-store";
import { moveTo } from "@/lib/ledger/work-keep";
import { AFTER } from "@/lib/ledger/work-letters";
import { MAIN_CALL, tellHowItWent } from "@/lib/ledger/work-prep";
import type { Call, CallNotes } from "@/lib/ledger/work-prep";

import { SayButton } from "../daily/SayButton";
import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

const SAMPLE: Record<PipelineKey, string> = {
  find: "Ada wants a two week trial with one agent. I send the start guide on Friday",
  job: "Aisha liked the clinic project. I send my test notes, and they decide next week",
  meet: "Rafael told me how the first forest said yes. I promised two hours a month",
  map: "It went well. I send my chart on Friday",
};
const OTHER = "It went well. I send more details on Friday";

/** Right after the call: what was said becomes a thank you, a task and a line in the history. */
export function PrepAfter({ call, notes }: { call: Call; notes: CallNotes }) {
  const { pipeline } = usePipeline();
  const { board, items, messages } = useWork();
  const openMessage = useOpenMessage();
  const [text, setText] = useState<string | null>(null);
  const hear = useCallback((heard: string) => setText(heard), []);
  const { who } = call.prep;
  const item = items.find((entry) => [call.company, who].includes(entry.name));
  const last = board.at(-1);
  const card = board
    .flatMap((column) => column.cards)
    .find((entry) => [call.company, who].includes(entry.name));
  const there = last?.cards.some((entry) => entry.id === card?.id);
  const letter = item ? `${AFTER}${item.id}` : "";
  const sent = messages.some((message) => message.id === letter && message.status === "sent");

  if (text !== null)
    return (
      <Section title="Right after the call">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            showToast(
              "Saved. The thank you is written",
              tellHowItWent(pipeline, call, text.trim()),
            );
            setText(null);
          }}
        >
          <textarea
            className="mtx"
            aria-label="How it went"
            placeholder="How did it go, and what did you promise?"
            autoFocus
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <div className="rw">
            <Button look="primary" small icon="check" type="submit" disabled={!text.trim()}>
              Save it
            </Button>
            <Button small onClick={() => setText(null)}>
              Cancel
            </Button>
            <span className="gx" />
            <SayButton sample={call.id === MAIN_CALL ? SAMPLE[pipeline] : OTHER} onText={hear} />
          </div>
        </form>
      </Section>
    );
  if (!notes.told)
    return (
      <Section title="Right after the call">
        <p className="mu">
          Say how it went in one breath. We write the thank you and set the next step.
        </p>
        <Button icon="mic" onClick={() => setText("")}>
          Tell me how it went
        </Button>
      </Section>
    );
  return (
    <Section
      title="How it went"
      side={
        <button type="button" className="lk" onClick={() => setText(notes.told)}>
          Change
        </button>
      }
    >
      <p className="mu">{notes.told}</p>
      <div className="rw">
        {letter && !sent ? (
          <Button look="primary" small icon="mail" onClick={() => openMessage(letter)}>
            Read the thank you
          </Button>
        ) : null}
        {card && last && !there ? (
          <Button
            small
            onClick={() =>
              showToast(`${card.name} moved to ${last.name}`, moveTo(pipeline, card, last.id))
            }
          >
            {`Move to ${last.name}`}
          </Button>
        ) : null}
      </div>
    </Section>
  );
}
