"use client";

import { useCallback, useState } from "react";

import { changeNotes } from "@/lib/ledger/work-prep";
import type { Call, CallNotes } from "@/lib/ledger/work-prep";

import { usePipeline } from "../shell/PipelineContext";
import { Face } from "../ui/Face";
import { Section } from "../ui/Section";

import { NotesBox } from "./NotesBox";
import { PrepAfter } from "./PrepAfter";
import { PrepAim } from "./PrepAim";
import { PrepHead } from "./PrepHead";
import { PrepPlan } from "./PrepPlan";
import { PrepPractice } from "./PrepPractice";
import { PrepTodo } from "./PrepTodo";

const SAMPLE =
  "They ask about the price first. They want to start small. Send one example on Friday";

interface PrepDeskProps {
  call: Call;
  notes: CallNotes;
  practising: boolean;
  onPractise: (on: boolean) => void;
}

export function PrepDesk({ call, notes, practising, onPractise }: PrepDeskProps) {
  const { pipeline } = usePipeline();
  const [writing, setWriting] = useState(false);
  const { id, prep } = call;
  const write = useCallback(
    (text: string) => {
      changeNotes(pipeline, id, { notes: text });
    },
    [pipeline, id],
  );
  return (
    <>
      <PrepHead
        call={call}
        notes={notes}
        onPractise={() => onPractise(true)}
        onNotes={() => setWriting(true)}
      />
      <div className="hg2">
        <div>
          {practising ? (
            <PrepPractice call={call} notes={notes} onClose={() => onPractise(false)} />
          ) : null}
          {writing ? (
            <NotesBox
              text={notes.notes}
              sample={SAMPLE}
              focus
              onText={write}
              onClose={() => setWriting(false)}
            />
          ) : null}
          <PrepAim call={call} notes={notes} />
          <PrepPlan call={call} />
        </div>
        <aside>
          {prep.about ? (
            <Section title={`About ${prep.who.split(" ")[0]}`}>
              <div className="f1 abt">
                <Face name={prep.who} size={44} />
                <p>{prep.about}</p>
              </div>
            </Section>
          ) : null}
          <PrepTodo call={call} notes={notes} />
          <PrepAfter call={call} notes={notes} />
        </aside>
      </div>
    </>
  );
}
