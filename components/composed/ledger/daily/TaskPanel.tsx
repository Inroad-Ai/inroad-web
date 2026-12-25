"use client";

import { useCallback, useState } from "react";

import { dateValue, labelFromValue, readTask } from "@/lib/ledger/task-days";
import { deleteTask, saveTask, taskPlans } from "@/lib/ledger/task-plans";
import { NOTHING_TO_PREPARE, canPrepare, isPreparable } from "@/lib/ledger/task-prepare";
import type { PipelineKey } from "@/lib/ledger/types";
import { closePanel, showToast } from "@/lib/ledger/ui-store";
import { useStore } from "@/lib/ledger/use-store";

import type { LayerProps } from "../overlays/OverlayHost";
import { SidePanel } from "../overlays/SidePanel";
import { usePipeline } from "../shell/PipelineContext";
import { useWork } from "../shell/use-work";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { SayButton } from "./SayButton";

const NAMES: Record<PipelineKey, string> = {
  find: "Nora",
  job: "Mara",
  meet: "Hana",
  map: "Farah",
};
const DAYS = ["Today", "Tomorrow", "Friday", "Next week"];

/** Adds a task, or changes the one named by `arg`. */
export function TaskPanel({ arg }: LayerProps) {
  const { pipeline } = usePipeline();
  const work = useWork();
  const task = work.tasks.find((entry) => entry.id === arg);
  const plan = useStore(taskPlans.of(pipeline));
  const [text, setText] = useState(task?.title ?? "");
  const [picked, setPicked] = useState(task?.due ?? "");
  const [byInRoad, setByInRoad] = useState(task ? task.id in plan.prepared : false);
  const read = task ? { title: text.trim(), due: null } : readTask(text);
  const due = picked || read.due || "Today";
  const days = DAYS.includes(due) ? DAYS : [...DAYS, due];
  const hear = useCallback((heard: string) => setText(heard), []);

  const possible = task
    ? isPreparable(pipeline, work, { ...task, title: read.title })
    : canPrepare(pipeline, work, read.title);
  const save = () => {
    if (!read.title) return;
    const fields = { title: read.title, due, byInRoad: byInRoad && possible };
    const undo = saveTask(pipeline, fields, task?.id);
    closePanel();
    showToast(task ? "Saved" : `Added for ${due}`, undo);
  };

  return (
    <SidePanel
      title={task ? "Change the task" : "Add a task"}
      footer={
        <>
          <Button look="primary" onClick={save} disabled={!read.title}>
            {task ? "Save it" : "Add it"}
          </Button>
          <Button look="quiet" onClick={closePanel}>
            Cancel
          </Button>
          {task ? (
            <Button
              look="danger"
              icon="trash"
              onClick={() => {
                const undo = deleteTask(pipeline, task.id);
                closePanel();
                showToast(`Deleted: ${task.title}`, undo);
              }}
            >
              Delete it
            </Button>
          ) : null}
        </>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <label htmlFor="task-text" className="lbl">
          What do you want to do?
        </label>
        <div className="ask">
          <input
            id="task-text"
            type="text"
            value={text}
            autoComplete="off"
            placeholder={`For example: call ${NAMES[pipeline]} back`}
            onChange={(event) => setText(event.target.value)}
          />
          <SayButton sample={`Call ${NAMES[pipeline]} back on Friday`} onText={hear} />
        </div>
        {read.due && !picked ? (
          <p className="fn" role="status">
            We read the day from your words: {read.due}
          </p>
        ) : null}
        <h3>When</h3>
        <div className="cks">
          {days.map((day) => (
            <button
              key={day}
              type="button"
              className={`ck ${day === due ? "on" : ""}`}
              aria-pressed={day === due}
              onClick={() => setPicked(day)}
            >
              {day}
            </button>
          ))}
        </div>
        <label className="pday">
          <Icon name="cal" size={15} />
          Another day
          <input
            type="date"
            min={dateValue("Today")}
            value={dateValue(due)}
            onChange={(event) => setPicked(labelFromValue(event.target.value))}
          />
        </label>
        <h3>Who does it</h3>
        <div className="cks">
          {["I do it", "InRoad prepares it"].map((name, index) => (
            <button
              key={name}
              type="button"
              className={`ck ${byInRoad === (index === 1) ? "on" : ""}`}
              aria-pressed={byInRoad === (index === 1)}
              onClick={() => setByInRoad(index === 1)}
            >
              {name}
            </button>
          ))}
        </div>
        {byInRoad ? (
          <p className="fn" aria-live="polite">
            {possible || !read.title
              ? "You read it first. Nothing goes out by itself."
              : NOTHING_TO_PREPARE}
          </p>
        ) : null}
      </form>
    </SidePanel>
  );
}
