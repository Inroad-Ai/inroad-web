"use client";

import { useRef } from "react";

import { closePopover, togglePopover } from "@/lib/ledger/ui-store";

import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

interface SendTimesProps {
  id: string;
  times: string[];
  onPick: (time: string) => void;
}

/** The small arrow beside "Send tomorrow": the other times to send. */
export function SendTimes({ id, times, onPick }: SendTimesProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        type="button"
        className="b ic"
        ref={anchor}
        aria-haspopup="dialog"
        aria-label="Other times"
        data-tip="Other times"
        onClick={() => togglePopover(id)}
      >
        <Icon name="down" size={15} />
      </button>
      <Popover id={id} anchor={anchor} label="Send later">
        <small className="pmh">Send it</small>
        {times.map((time) => (
          <button
            key={time}
            type="button"
            onClick={() => {
              closePopover();
              onPick(time);
            }}
          >
            <Icon name="clock" size={15} />
            {time}
          </button>
        ))}
      </Popover>
    </>
  );
}
