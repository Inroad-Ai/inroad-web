"use client";

import { pickTimes } from "@/lib/ledger/work-reply";
import type { Answer } from "@/lib/ledger/work-reply";
import { slotsFor } from "@/lib/ledger/work-reply-times";

import { usePipeline } from "../shell/PipelineContext";

interface ReplyTimesProps {
  answer: Answer;
  onChange: (answer: Answer) => void;
}

/** Times from the calendar. Picking one changes the sentence in the answer too. */
export function ReplyTimes({ answer, onChange }: ReplyTimesProps) {
  const { pipeline } = usePipeline();
  const title = {
    find: "Offer these times",
    job: "You are free at",
    meet: "Their times and your calendar",
    map: "",
  }[pipeline];
  return (
    <section className="bxs slt">
      <h2>{title}</h2>
      <div className="sls">
        {slotsFor(pipeline).map((slot) => {
          const on = answer.picked.includes(slot.id);
          const next = on
            ? answer.picked.filter((id) => id !== slot.id)
            : [...answer.picked, slot.id];
          return (
            <button
              key={slot.id}
              type="button"
              className={on ? "on" : ""}
              aria-pressed={on}
              disabled={slot.busy}
              onClick={() => onChange(pickTimes(pipeline, answer, next))}
            >
              <small>{slot.day}</small>
              <b>{slot.time}</b>
              <small>{slot.busy ? "You are busy" : on ? "In your answer" : "Free"}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
