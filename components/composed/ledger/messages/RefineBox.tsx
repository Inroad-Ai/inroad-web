"use client";

import { useState } from "react";

import { TONES, readRefine } from "@/lib/ledger/draft-refine";
import type { Message } from "@/lib/ledger/work";
import { showToast } from "@/lib/ledger/ui-store";
import { alwaysWrite, setWishes, wishesOf } from "@/lib/ledger/work-write";

import { SayButton } from "../daily/SayButton";
import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const SAID = "Say that I am free on Tuesday or Wednesday";

interface Last {
  said: string;
  /** The line that was added, when there is one to keep for good. */
  line: string;
  undo: (() => void) | null;
  saved: boolean;
}

/** Changes the message by a choice, by typing or by voice. */
export function RefineBox({ message }: { message: Message }) {
  const { pipeline, info } = usePipeline();
  const [text, setText] = useState("");
  const [last, setLast] = useState<Last | null>(null);
  const wishes = wishesOf(pipeline, message);

  const change = () => {
    const answer = readRefine(text, wishes, message.draft.body);
    if (!answer.ok) {
      setLast({ said: answer.why, line: "", undo: null, saved: false });
      return;
    }
    const undo = setWishes(pipeline, message, answer.wishes, answer.subject);
    const line = answer.wishes.added.find((entry) => !wishes.added.includes(entry)) ?? "";
    setLast({ said: answer.said, line, undo, saved: false });
    setText("");
  };
  const keep = () => {
    if (!last) return;
    const { others, undo } = alwaysWrite(pipeline, last.line, message.id);
    setLast({ ...last, saved: true });
    const where = others
      ? ` and in ${others} other ${info.draftWord}${others === 1 ? "" : "s"}`
      : "";
    showToast(`Saved in your writing rules${where}`, () => {
      undo();
      setLast({ ...last, saved: false });
    });
  };

  return (
    <div className="rf">
      <h2>Change how it sounds</h2>
      <div className="cks">
        {TONES.map((tone) => (
          <button
            key={tone}
            type="button"
            className={wishes.tone === tone ? "ck on" : "ck"}
            aria-pressed={wishes.tone === tone}
            onClick={() => {
              setWishes(pipeline, message, { ...wishes, tone });
              setLast(null);
            }}
          >
            {tone}
          </button>
        ))}
      </div>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          change();
        }}
      >
        <input
          type="text"
          aria-label="Say what to change"
          placeholder="Or say what to change"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <SayButton sample={SAID} onText={setText} />
        <Button type="submit">Change it</Button>
      </form>
      <div role="status">
        {last ? (
          <p className="sr1">
            <Icon name={last.undo ? "check" : "info"} size={15} />
            <span>{last.saved ? "Saved in your writing rules." : last.said}</span>
            {last.undo && !last.saved ? (
              <button
                type="button"
                className="lk"
                onClick={() => {
                  last.undo?.();
                  setLast(null);
                }}
              >
                Undo
              </button>
            ) : null}
            {last.line && !last.saved ? (
              <button type="button" className="lk" onClick={keep}>
                Always write it this way
              </button>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
