import type { Draft, LedgerAction, PipelineKey } from "./types";
import { DATA } from "./data";
import { changeWork, log, workStore } from "./work";
import type { Work } from "./work";

export interface NewTask {
  title: string;
  about: string;
  due?: string;
  label?: string;
  action?: LedgerAction;
}

export const taskId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const hasTask = (work: Work, title: string) =>
  work.tasks.some((task) => task.id === taskId(title) && !task.done);

/** Puts something on the task list once. Returns undo. */
export function addTask(pipeline: PipelineKey, task: NewTask): () => void {
  const { title, about, due = "This week", label = "Open", action = { kind: "none" } } = task;
  const id = taskId(title);
  return changeWork(pipeline, (work) => ({
    ...work,
    tasks: [
      ...work.tasks.filter((entry) => entry.id !== id),
      { id, title, about, due, label, action, now: due === "Today", done: false },
    ],
  }));
}

export function finishTask(pipeline: PipelineKey, id: string): () => void {
  return changeWork(pipeline, (work) => ({
    ...work,
    tasks: work.tasks.map((task) => (task.id === id ? { ...task, done: true } : task)),
  }));
}

export interface NewMessage {
  id: string;
  about: string;
  why: string;
  draft: Draft;
}

/** Writes a message that waits for the person, with a card for it in the first column. */
export function addDraft(pipeline: PipelineKey, message: NewMessage): void {
  const { id, about, why, draft } = message;
  if (
    workStore(pipeline)
      .get()
      .messages.some((entry) => entry.id === id)
  )
    return;
  const card = {
    id,
    name: about,
    sub: why,
    label: DATA[pipeline].board[0]?.cards[0]?.label ?? "Read it",
    action: { kind: "page" as const, page: "write" as const },
    when: "Today",
    tone: "",
  };
  changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        board: work.board.map((column, index) =>
          index === 0 ? { ...column, cards: [card, ...column.cards] } : column,
        ),
        messages: [
          { id, about, when: "Today", status: "waiting", sendAt: "", draft },
          ...work.messages,
        ],
      },
      `We wrote a message to ${draft.to}`,
      why,
      "Writer",
    ),
  );
}
