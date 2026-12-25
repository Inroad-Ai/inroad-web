import { askFacts } from "./chat-facts";
import type { PipelineKey, Task } from "./types";
import type { Work } from "./work";

/** True when the task names somebody we know something about, so there is something to read. */
export function canPrepare(pipeline: PipelineKey, work: Work, title: string): boolean {
  const { items, messages } = askFacts(pipeline, work, title);
  return items.length + messages.length > 0;
}

/** Tasks that we wrote ourselves always open a page with the work on it. */
export const isPreparable = (pipeline: PipelineKey, work: Work, task: Task) =>
  task.action.kind !== "none" || canPrepare(pipeline, work, task.title);

export const NOTHING_TO_PREPARE =
  "This names nobody from your list or messages, so there is nothing we can prepare. It stays with you.";
