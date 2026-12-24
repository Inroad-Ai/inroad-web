"use client";

import { useState } from "react";

import { showToast } from "@/lib/ledger/ui-store";
import { changeNotes } from "@/lib/ledger/work-prep";
import type { Call, CallNotes } from "@/lib/ledger/work-prep";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Section } from "../ui/Section";

export function PrepAim({ call, notes }: { call: Call; notes: CallNotes }) {
  const { pipeline } = usePipeline();
  const aim = notes.aim || call.prep.goal;
  const [text, setText] = useState<string | null>(null);
  const save = () => {
    const next = text?.trim() ?? "";
    setText(null);
    if (next && next !== aim)
      showToast("Your new aim is saved", changeNotes(pipeline, call.id, { aim: next }));
  };
  return (
    <Section
      title="Your aim"
      side={
        text === null ? (
          <button type="button" className="lk" onClick={() => setText(aim)}>
            Change
          </button>
        ) : null
      }
    >
      {text === null ? (
        <p className="aim">{aim}</p>
      ) : (
        <form
          className="ask"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <input
            type="text"
            aria-label="Your aim"
            autoFocus
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setText(null);
            }}
          />
          <Button small type="submit" disabled={!text.trim()}>
            Save it
          </Button>
        </form>
      )}
    </Section>
  );
}
