"use client";

import { useRef } from "react";

import { deleteTask, setByInRoad, setDue } from "@/lib/ledger/task-plans";
import { NOTHING_TO_PREPARE, isPreparable } from "@/lib/ledger/task-prepare";
import type { PipelineKey, Task } from "@/lib/ledger/types";
import { closePopover, openPanel, showToast, togglePopover } from "@/lib/ledger/ui-store";

import { useWork } from "../shell/use-work";
import { Icon } from "../ui/Icon";
import { IconButton } from "../ui/IconButton";
import { Popover } from "../ui/Popover";

interface TaskMoreProps {
  pipeline: PipelineKey;
  task: Task;
  byInRoad: boolean;
}

export function TaskMore({ pipeline, task, byInRoad }: TaskMoreProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const possible = isPreparable(pipeline, useWork(), task);
  const popover = `task-${task.id}`;
  const run = (change: () => void, text: string) => {
    closePopover();
    showToast(text, change);
  };
  return (
    <>
      <span ref={anchor}>
        <IconButton
          icon="more"
          label={`More for ${task.title}`}
          tip="Change, put off or delete"
          aria-haspopup="dialog"
          onClick={() => togglePopover(popover)}
        />
      </span>
      <Popover id={popover} anchor={anchor} align="end" label={`More for ${task.title}`}>
        <button type="button" onClick={() => openPanel("task", task.id)}>
          <Icon name="edit" size={15} />
          Change it
        </button>
        <button
          type="button"
          onClick={() => run(setDue(pipeline, task.id, "Tomorrow"), "Moved to tomorrow")}
        >
          <Icon name="clock" size={15} />
          Put it off to tomorrow
        </button>
        <button
          type="button"
          onClick={() => run(setDue(pipeline, task.id, "Next week"), "Moved to next week")}
        >
          <Icon name="cal" size={15} />
          Put it off to next week
        </button>
        <button
          type="button"
          onClick={() => {
            if (!byInRoad && !possible) {
              closePopover();
              showToast(NOTHING_TO_PREPARE);
              return;
            }
            run(
              setByInRoad(pipeline, task.id, !byInRoad),
              byInRoad ? "You do this one yourself" : "InRoad gets it ready for you to read",
            );
          }}
        >
          <Icon name={byInRoad ? "user" : "bolt"} size={15} />
          {byInRoad ? "I do it myself" : "Let InRoad prepare it"}
        </button>
        <button
          type="button"
          onClick={() => run(deleteTask(pipeline, task.id), `Deleted: ${task.title}`)}
        >
          <Icon name="trash" size={15} />
          Delete it
        </button>
      </Popover>
    </>
  );
}
