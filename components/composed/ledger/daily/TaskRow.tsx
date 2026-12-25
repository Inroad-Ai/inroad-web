"use client";

import { messageOfTask } from "@/lib/ledger/first-tasks";
import { handOver, setDone, setDue } from "@/lib/ledger/task-plans";
import type { Task } from "@/lib/ledger/types";
import { openPanel, showToast, togglePopover } from "@/lib/ledger/ui-store";
import { messageBehind } from "@/lib/ledger/work-links";

import { useOpenMessage } from "../home/use-open-message";
import { usePipeline } from "../shell/PipelineContext";
import { useAsk } from "../shell/use-ask";
import { useLedgerAction } from "../shell/use-ledger-action";
import { AskMenu } from "../ui/AskMenu";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

import { TaskMore } from "./TaskMore";
import { WhenMenu } from "./WhenMenu";

interface TaskRowProps {
  task: Task & { done: boolean };
  /** Whether InRoad prepares this one, and how far it is. */
  prepared?: "working" | "ready";
}

export function TaskRow({ task, prepared }: TaskRowProps) {
  const { pipeline } = usePipeline();
  const act = useLedgerAction();
  const ask = useAsk();
  const openMessage = useOpenMessage();
  const message = messageOfTask(task.id) || messageBehind(pipeline, task.id);
  const picksDate = task.action.kind === "say" && task.label === "Change the date";
  const readsAnswer = prepared === "ready" && task.action.kind === "none";

  const run = () => {
    if (readsAnswer) ask(`Show me what you prepared for: ${task.title}`, task.title);
    else if (picksDate) togglePopover(`when-${task.id}`);
    else if (task.action.kind === "say") {
      showToast(`We tell you on ${task.due}`, handOver(pipeline, task.id, true));
    } else if (task.action.kind === "none") openPanel("task", task.id);
    else if (message) openMessage(message);
    else act(task.action);
  };
  const tick = () => {
    const undo = setDone(pipeline, task.id, !task.done);
    if (!task.done) showToast(`Done: ${task.title}`, undo);
  };

  return (
    <li className={task.done ? "dn" : ""}>
      <button
        type="button"
        className={`cb rnd ${task.done ? "on" : ""}`}
        role="checkbox"
        aria-checked={task.done}
        aria-label={`Done: ${task.title}`}
        onClick={tick}
      >
        {task.done ? <Icon name="check" size={12} /> : null}
      </button>
      <div>
        <b>{task.title}</b>
        <small>
          {task.about}
          {prepared === "working" ? ". InRoad gets it ready now" : null}
          {prepared === "ready" ? ". InRoad got it ready for you" : null}
        </small>
      </div>
      <WhenMenu
        id={task.id}
        title={task.title}
        due={task.due}
        onPick={(due) => {
          if (due !== task.due) showToast(`Moved to ${due}`, setDue(pipeline, task.id, due));
        }}
      />
      {task.done ? null : (
        <>
          <AskMenu id={`task-${task.id}`} label="Ask" about={task.title} />
          <Button small look={task.now ? "primary" : "plain"} onClick={run}>
            {readsAnswer ? "Read it" : task.label}
          </Button>
        </>
      )}
      <TaskMore pipeline={pipeline} task={task} byInRoad={prepared !== undefined} />
    </li>
  );
}
