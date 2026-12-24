"use client";

import { useRef } from "react";

import { closePopover, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { changeNotes, readWhen } from "@/lib/ledger/work-prep";
import type { Call, CallNotes } from "@/lib/ledger/work-prep";
import { slotsFor } from "@/lib/ledger/work-reply-times";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

const DAY_NAMES: Record<string, string> = { Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };

interface PrepHeadProps {
  call: Call;
  notes: CallNotes;
  onPractise: () => void;
  onNotes: () => void;
}

export function PrepHead({ call, notes, onPractise, onNotes }: PrepHeadProps) {
  const { pipeline } = usePipeline();
  const anchor = useRef<HTMLSpanElement>(null);
  const { prep } = call;
  const when = readWhen(notes.when || prep.when);
  const free = slotsFor(pipeline).filter((slot) => !slot.busy);
  const pick = (day: string, time: string) => {
    const [name = "", date = ""] = day.split(" ");
    const undo = changeNotes(pipeline, call.id, {
      when: `${DAY_NAMES[name] ?? name} ${date} January, ${time}`,
    });
    closePopover();
    showToast(`The call is on ${DAY_NAMES[name] ?? name} at ${time}`, undo);
  };
  return (
    <section className="pph">
      {when ? (
        <div className="dte">
          <small>{when.month.slice(0, 3)}</small>
          <b>{when.day}</b>
          <small>{when.weekday.slice(0, 3)}</small>
        </div>
      ) : (
        <span className="ico xl">
          <Icon name="cal" size={24} />
        </span>
      )}
      <div>
        <h2 className="big">{prep.who}</h2>
        <p className="ld">
          {prep.role ? `${prep.role}. ` : ""}
          {when ? `${when.time}, ${prep.length}` : "No time yet"}
        </p>
      </div>
      <span className="gx" />
      {prep.when ? null : (
        <span ref={anchor}>
          <Button icon="cal" aria-haspopup="dialog" onClick={() => togglePopover("call-time")}>
            {when ? "Change the time" : "Set the time"}
          </Button>
        </span>
      )}
      <Popover id="call-time" anchor={anchor} align="end" label="When you are free">
        <small className="pmh">When you are free</small>
        {free.map((slot) => (
          <button key={slot.id} type="button" onClick={() => pick(slot.day, slot.time)}>
            <Icon name="clock" size={15} />
            {slot.day} January
            <em>{slot.time}</em>
          </button>
        ))}
      </Popover>
      <Button icon="mic" onClick={onPractise}>
        Practise out loud
      </Button>
      <Button look="primary" icon="edit" onClick={onNotes}>
        {notes.notes ? "Open my notes" : "Take notes for me"}
      </Button>
    </section>
  );
}
