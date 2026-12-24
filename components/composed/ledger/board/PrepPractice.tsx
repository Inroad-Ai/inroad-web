"use client";

import { useEffect, useState } from "react";

import { changeNotes } from "@/lib/ledger/work-prep";
import type { Call, CallNotes } from "@/lib/ledger/work-prep";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

const LONG = 45;

interface PrepPracticeProps {
  call: Call;
  notes: CallNotes;
  onClose: () => void;
}

/** One thing at a time, out loud: first what you want to say, then what they may ask. */
export function PrepPractice({ call, notes, onClose }: PrepPracticeProps) {
  const { pipeline } = usePipeline();
  const { prep } = call;
  const first = prep.who.split(" ")[0] ?? prep.who;
  const rounds = [
    ...prep.say.map(({ title, why }) => ({ lead: "You say", line: title, help: why })),
    ...prep.questions.map(({ ask, answer }) => ({
      lead: `${first} asks`,
      line: ask,
      help: answer,
    })),
  ];
  const [at, setAt] = useState(0);
  const [time, setTime] = useState(0);
  const [help, setHelp] = useState(false);
  const round = rounds[at];
  const over = !round;
  useEffect(() => {
    if (over) return;
    const timer = window.setInterval(() => setTime((now) => now + 1), 1000);
    return () => window.clearInterval(timer);
  }, [over, at]);
  const go = (next: number) => {
    setAt(next);
    setTime(0);
    setHelp(false);
    if (next === rounds.length) changeNotes(pipeline, call.id, { practised: notes.practised + 1 });
  };
  return (
    <Section
      title="Practise out loud"
      className="prx"
      side={
        <small>
          {over
            ? notes.practised > 1
              ? `Practised ${notes.practised} times`
              : "Practised once"
            : `${at + 1} of ${rounds.length}`}
        </small>
      }
    >
      <div aria-live="polite">
        {round ? (
          <>
            <small>{round.lead}</small>
            <p className="aim">{round.line}</p>
            {help ? <p className="mu">{round.help}</p> : null}
          </>
        ) : (
          <p className="aim">That was all of it. You are ready for {first}.</p>
        )}
      </div>
      <div className="rw">
        {over ? (
          <Button look="primary" icon="redo" onClick={() => go(0)}>
            Once more
          </Button>
        ) : (
          <>
            <Button look="primary" icon="check" onClick={() => go(at + 1)}>
              I said it
            </Button>
            <Button aria-pressed={help} onClick={() => setHelp(!help)}>
              {help ? "Hide the help" : "Help me"}
            </Button>
            {at > 0 ? <Button onClick={() => go(at - 1)}>Back one</Button> : null}
          </>
        )}
        <span className="gx" />
        {over ? null : (
          <small>
            {time > LONG ? `${time} seconds. Try to make it shorter` : `${time} seconds`}
          </small>
        )}
        <Button look="quiet" onClick={onClose}>
          Stop
        </Button>
      </div>
    </Section>
  );
}
