"use client";

import { useRef } from "react";

import { closePopover, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { putOff } from "@/lib/ledger/work-home";
import type { NextStep } from "@/lib/ledger/work-next";

import { usePipeline } from "../shell/PipelineContext";
import { Button } from "../ui/Button";
import { Popover } from "../ui/Popover";

const TIMES = [
  { name: "In two hours", at: "10:12" },
  { name: "This afternoon", at: "14:00" },
  { name: "Tomorrow morning", at: "Tuesday, 08:00" },
  { name: "Friday", at: "8 January" },
];

interface LaterMenuProps {
  step: Pick<NextStep, "id" | "name">;
  label?: string;
  look?: "plain" | "quiet";
}

export function LaterMenu({ step, label = "Later", look = "quiet" }: LaterMenuProps) {
  const { pipeline } = usePipeline();
  const anchor = useRef<HTMLButtonElement>(null);
  const pick = (name: string, at: string) => {
    closePopover();
    const undo = putOff(pipeline, step.id, step.name, at);
    showToast(`${step.name} comes back ${name.toLowerCase()}`, undo);
  };
  return (
    <>
      <Button
        look={look}
        icon="clock"
        ref={anchor}
        aria-haspopup="dialog"
        onClick={() => togglePopover("later")}
      >
        {label}
      </Button>
      <Popover id="later" anchor={anchor} label="Bring this back">
        {TIMES.map(({ name, at }) => (
          <button key={name} type="button" onClick={() => pick(name, at)}>
            {name}
            <small>{at}</small>
          </button>
        ))}
      </Popover>
    </>
  );
}
