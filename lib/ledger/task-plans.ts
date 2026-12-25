import { isNewAccount } from "./account";
import { z } from "zod";

import { perPipeline } from "./per-pipeline";
import { daysAway } from "./task-days";
import type { PipelineKey, Task } from "./types";
import { changeWork, historyEntry, log } from "./work";

const planSchema = z.object({
  /** Tasks InRoad prepares. Every other task is the person's own. */
  prepared: z.record(z.string(), z.enum(["working", "ready"])),
  /** Tasks handed over completely. They show under "We do these for you". */
  handed: z.array(z.string()),
  autoOff: z.array(z.string()),
  hideDone: z.boolean(),
});
export type TaskPlan = z.infer<typeof planSchema>;

export const taskPlans = perPipeline<TaskPlan>("tasks", planSchema, () => ({
  prepared: {},
  handed: [],
  autoOff: [],
  hideDone: false,
}));

export const AUTO: Record<PipelineKey, { title: string; when: string }[]> = {
  find: [
    { title: "Remind Tomas if nothing comes", when: "Today, 14:00" },
    { title: "Check 2 email addresses", when: "Tonight" },
    { title: "Look for new companies", when: "Tomorrow, 08:00" },
  ],
  job: [
    { title: "Watch Clover Studio for a new date", when: "Every hour" },
    { title: "Remind Ivy at Marlow", when: "Friday" },
    { title: "Look for new jobs", when: "Tomorrow, 08:00" },
  ],
  meet: [
    { title: "Listen to 2 more talks", when: "Tonight" },
    { title: "Remind you about Jonas", when: "2 March" },
    { title: "Look for new people", when: "Tomorrow, 08:00" },
  ],
  map: [
    { title: "Compare 14 price pages", when: "Tomorrow, 08:00" },
    { title: "Read the new register", when: "Wednesday" },
    { title: "Remind Dr Lin Wei", when: "Thursday" },
  ],
};

const DAILY = /^(Look for|Compare) /;
/** What we do by ourselves. A new account has nobody to remind yet, only the daily look. */
export const autoFor = (pipeline: PipelineKey, work: { setupRows: number[] | null }) =>
  isNewAccount(work) ? AUTO[pipeline].filter(({ title }) => DAILY.test(title)) : AUTO[pipeline];

const USUAL_MINUTES = 5;
const MINUTES: Record<PipelineKey, number> = { find: 4, job: 5, meet: 3, map: 4 };

export function minutesFor(pipeline: PipelineKey, tasks: Task[]): number {
  const own = tasks.filter((task) => task.id.startsWith("own-")).length;
  const minutes = (tasks.length - own) * MINUTES[pipeline] + own * USUAL_MINUTES;
  return pipeline === "meet" && tasks.length - own > 2 ? minutes + 1 : minutes;
}

export interface TaskFields {
  title: string;
  due: string;
  byInRoad: boolean;
}

const setWho = (plan: TaskPlan, id: string, byInRoad: boolean): TaskPlan => {
  const { [id]: before, ...others } = plan.prepared;
  return { ...plan, prepared: byInRoad ? { ...others, [id]: before ?? "working" } : others };
};

/** Runs two changes as one, so one Undo takes both back. */
const both = (first: () => void, second: () => void) => () => {
  first();
  second();
};

export function saveTask(pipeline: PipelineKey, fields: TaskFields, id?: string): () => void {
  const target = id ?? `own-${historyEntry("", "").id}`;
  const now = daysAway(fields.due) <= 0;
  const work = changeWork(pipeline, (current) => {
    if (id) {
      return {
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === id ? { ...task, title: fields.title, due: fields.due, now } : task,
        ),
      };
    }
    const task = {
      id: target,
      title: fields.title,
      about: "You added this",
      due: fields.due,
      label: "Change it",
      action: { kind: "none" as const },
      now,
      done: false,
    };
    return log({ ...current, tasks: [task, ...current.tasks] }, "You added a task", fields.title);
  });
  return both(
    work,
    taskPlans.change(pipeline, (plan) => setWho(plan, target, fields.byInRoad)),
  );
}

export function setDue(pipeline: PipelineKey, id: string, due: string): () => void {
  return changeWork(pipeline, (work) => ({
    ...work,
    tasks: work.tasks.map((task) =>
      task.id === id ? { ...task, due, now: daysAway(due) <= 0 } : task,
    ),
  }));
}

export function setDone(pipeline: PipelineKey, id: string, done: boolean): () => void {
  return changeWork(pipeline, (work) => {
    const task = work.tasks.find((entry) => entry.id === id);
    if (!task) return work;
    const next = {
      ...work,
      tasks: work.tasks.map((entry) => (entry.id === id ? { ...entry, done } : entry)),
    };
    return done ? log(next, `You finished: ${task.title}`, task.about) : next;
  });
}

export function deleteTask(pipeline: PipelineKey, id: string): () => void {
  return changeWork(pipeline, (work) => ({
    ...work,
    tasks: work.tasks.filter((task) => task.id !== id),
  }));
}

export function setByInRoad(pipeline: PipelineKey, id: string, byInRoad: boolean): () => void {
  return taskPlans.change(pipeline, (plan) => setWho(plan, id, byInRoad));
}

export function finishPreparing(pipeline: PipelineKey, id: string): void {
  taskPlans.change(pipeline, (plan) =>
    plan.prepared[id] === "working"
      ? { ...plan, prepared: { ...plan.prepared, [id]: "ready" } }
      : plan,
  );
}

export function handOver(pipeline: PipelineKey, id: string, handed: boolean): () => void {
  return taskPlans.change(pipeline, (plan) => ({
    ...plan,
    handed: handed ? [...plan.handed, id] : plan.handed.filter((entry) => entry !== id),
  }));
}

export function setAuto(pipeline: PipelineKey, title: string, on: boolean): () => void {
  return taskPlans.change(pipeline, (plan) => ({
    ...plan,
    autoOff: on ? plan.autoOff.filter((entry) => entry !== title) : [...plan.autoOff, title],
  }));
}
