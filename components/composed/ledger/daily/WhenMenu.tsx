"use client";

import { useRef } from "react";

import { dateValue, daysAway, labelFromValue } from "@/lib/ledger/task-days";
import { closePopover, togglePopover, uiStore } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import { Icon } from "../ui/Icon";
import { Popover } from "../ui/Popover";

const DAYS = ["Today", "Tomorrow", "Friday", "Next week"];

interface WhenMenuProps {
  id: string;
  title: string;
  due: string;
  onPick: (due: string) => void;
}

/** The day of a task. Pressing it lets the person move the task to another day. */
export function WhenMenu({ id, title, due, onPick }: WhenMenuProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const popover = `when-${id}`;
  const open = useStore(uiStore).popover === popover;
  const pick = (next: string) => {
    if (!next) return;
    closePopover();
    onPick(next);
  };
  return (
    <>
      <button
        type="button"
        ref={anchor}
        className={`due ${daysAway(due) <= 0 ? "now" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${due}. Change the day for ${title}`}
        data-tip="Change the day"
        onClick={() => togglePopover(popover)}
      >
        {due}
      </button>
      <Popover id={popover} anchor={anchor} label="Change the day">
        {DAYS.map((day) => (
          <button key={day} type="button" aria-pressed={day === due} onClick={() => pick(day)}>
            <Icon name={day === due ? "check" : "cal"} size={15} />
            {day}
          </button>
        ))}
        <label className="pday">
          Another day
          <input
            type="date"
            min={dateValue("Today")}
            defaultValue={dateValue(due)}
            onChange={(event) => pick(labelFromValue(event.target.value))}
          />
        </label>
      </Popover>
    </>
  );
}
