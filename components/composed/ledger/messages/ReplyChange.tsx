"use client";

import { useState } from "react";

import { changeAnswer } from "@/lib/ledger/work-reply";
import type { Answer } from "@/lib/ledger/work-reply";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const EXAMPLE = {
  find: "offer Friday only",
  job: "offer Friday only",
  meet: "ask four questions",
  map: "ask for one number too",
};

interface ReplyChangeProps {
  answer: Answer;
  onChange: (answer: Answer) => void;
}

/** Changes the answer by typing or by voice. */
export function ReplyChange({ answer, onChange }: ReplyChangeProps) {
  const { pipeline } = usePipeline();
  const [text, setText] = useState("");
  const [last, setLast] = useState<{ said: string; before: Answer | null } | null>(null);
  const example = EXAMPLE[pipeline];
  return (
    <>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          const change = changeAnswer(pipeline, answer, text);
          if (!change.ok) return setLast({ said: change.why, before: null });
          setLast({ said: change.said, before: answer });
          onChange(change.answer);
          setText("");
        }}
      >
        <input
          type="text"
          aria-label="Say what to change"
          placeholder={`Say what to change, for example: ${example}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <SayButton
          sample={`${example.charAt(0).toUpperCase()}${example.slice(1)}`}
          onText={setText}
        />
        <Button type="submit">Change it</Button>
      </form>
      <div role="status">
        {last ? (
          <p className="sr1">
            <Icon name={last.before ? "check" : "info"} size={15} />
            <span>{last.said}</span>
            {last.before ? (
              <button
                type="button"
                className="lk"
                onClick={() => {
                  if (last.before) onChange(last.before);
                  setLast(null);
                }}
              >
                Undo
              </button>
            ) : null}
          </p>
        ) : null}
      </div>
    </>
  );
}
