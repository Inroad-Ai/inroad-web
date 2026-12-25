import { INFO } from "./data";
import { nobodyFound } from "./draft-plain";
import type { LedgerAction, PipelineKey } from "./types";
import type { Work } from "./work";

type Task = Work["tasks"][number];

/** The one thing besides messages that a new pipeline asks about, by its place in INFO. */
interface Decision {
  place: number;
  about: string;
  label: string;
  action: (work: Work) => LedgerAction;
}
const DECISIONS: Record<PipelineKey, Decision> = {
  find: {
    place: 2,
    about: "Oakfield Insurance",
    label: "Decide",
    action: (work) => ({
      kind: "item",
      index: work.items.find((item) => item.name === "Oakfield Insurance")?.index ?? 0,
    }),
  },
  job: {
    place: 2,
    about: "Your resume",
    label: "Add the link",
    action: () => ({ kind: "page", page: "resume" }),
  },
  meet: {
    place: 2,
    about: "Your introduction",
    label: "Read it",
    action: () => ({ kind: "page", page: "intro" }),
  },
  map: {
    place: 1,
    about: "Your list",
    label: "Choose",
    action: () => ({ kind: "page", page: "list" }),
  },
};

export const decisionPlace = (pipeline: PipelineKey) => DECISIONS[pipeline].place;
export const decisionId = (pipeline: PipelineKey) =>
  `first ${INFO[pipeline].firstApprovals[decisionPlace(pipeline)]?.title ?? ""}`;

/** Whether the question still has a point: the thing it asks about is there and nobody answered. */
export function decisionOpen(pipeline: PipelineKey, work: Work): boolean {
  if (work.approved.includes(decisionId(pipeline))) return false;
  if (pipeline === "find") {
    const item = work.items.find((entry) => entry.name === DECISIONS.find.about);
    return Boolean(item && nobodyFound(item) && item.stage !== "Not a fit");
  }
  if (pipeline === "job") return work.items.some((item) => item.missing === "Portfolio link");
  if (pipeline === "map")
    return work.items.some((item) => item.sub === "Remote monitoring" && !item.watching);
  return work.items.length > 0;
}

const DECIDE = "first-decision";
const READ = "read-message-";
const taskOf = (id: string) => `${READ}${id}`;

const readTask = (pipeline: PipelineKey, message: Work["messages"][number]): Task => ({
  id: taskOf(message.id),
  title: `Read the ${INFO[pipeline].draftWord} to ${message.draft.to}`,
  about: message.about,
  due: "Today",
  label: `Read the ${INFO[pipeline].draftWord}`,
  action: { kind: "page", page: "write" },
  now: true,
  done: false,
});

/** The tasks of a pipeline on its first day: one for each message that waits, and one question. */
export function firstTasks(pipeline: PipelineKey, work: Work): Task[] {
  const { about, label, action } = DECISIONS[pipeline];
  const title = INFO[pipeline].firstApprovals[decisionPlace(pipeline)]?.title ?? "";
  return [
    ...work.messages
      .filter((message) => message.status !== "skipped")
      .map((message) => ({ ...readTask(pipeline, message), done: message.status !== "waiting" })),
    ...(decisionOpen(pipeline, work)
      ? [
          {
            id: DECIDE,
            title,
            about,
            due: "Today",
            label,
            action: action(work),
            now: true,
            done: false,
          },
        ]
      : []),
  ];
}

type Log = (work: Work, title: string, detail: string, by: string) => Work;

/** The message a task is about, or an empty text. */
export const messageOfTask = (task: string) =>
  task.startsWith(READ) ? task.slice(READ.length) : "";

/**
 * In a new account a task opens and closes with the message or question it is about, and a
 * message that is written later shows in the history too.
 */
export function followUp(pipeline: PipelineKey, before: Work, after: Work, log: Log): Work {
  if (!before.setupRows || !after.setupRows) return after;
  const old = new Map(before.messages.map((message) => [message.id, message.status]));
  const moved = after.messages.filter((message) => old.get(message.id) !== message.status);
  const decided = decisionOpen(pipeline, before) !== decisionOpen(pipeline, after);
  if (!moved.length && !decided) return after;
  const known = new Set(after.tasks.map((task) => task.id));
  const done = new Map(moved.map(({ id, status }) => [taskOf(id), status !== "waiting"]));
  if (decided) done.set(DECIDE, !decisionOpen(pipeline, after));
  const word = INFO[pipeline].draftWord;
  const next = moved
    .filter(({ id }) => !old.has(id) && after.history === before.history)
    .reduce(
      (work, { draft, about }) => log(work, `Wrote the ${word} to ${draft.to}`, about, "Writer"),
      after,
    );
  return {
    ...next,
    tasks: [
      ...moved
        .filter(({ id, status }) => status === "waiting" && !known.has(taskOf(id)))
        .map((message) => readTask(pipeline, message)),
      ...after.tasks.map((task) => ({ ...task, done: done.get(task.id) ?? task.done })),
    ],
  };
}
