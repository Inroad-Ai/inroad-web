import { z } from "zod";

import { createStore } from "./create-store";
import type { LedgerStore } from "./create-store";
import { DATA } from "./data";
import { draftFor } from "./drafts";
import {
  boardSchema,
  draftSchema,
  historySchema,
  itemSchema,
  notificationSchema,
  taskSchema,
} from "./schemas";
import { PIPELINE_KEYS } from "./types";
import type { Draft, HistoryEntry, Item, PipelineKey } from "./types";
import { cardIn } from "./work-cards";
import { settle } from "./work-links";
import { followUp } from "./first-tasks";

const messageSchema = z.object({
  id: z.string(),
  /** Name of the company or person this message is about, as shown in the list. */
  about: z.string(),
  when: z.string(),
  status: z.enum(["waiting", "scheduled", "sent", "skipped"]),
  sendAt: z.string(),
  /** A letter that was only opened to read it. It does not count as waiting. */
  quiet: z.boolean().optional(),
  /** What the person changed: single wishes, or the whole text by hand. The rules leave a text alone. */
  touched: z.enum(["wishes", "text"]).optional(),
  /** Lines the person took out, also when a writing rule would put them in. */
  cut: z.array(z.string()).optional(),
  draft: draftSchema,
  /** The text as it went out, so a rule that changes later does not change it. */
  sent: draftSchema.optional(),
});
export type Message = z.infer<typeof messageSchema>;

const workSchema = z.object({
  /** "Replied" is the old word for the stage that the board calls "Answered". */
  items: z.array(
    itemSchema.transform((item) =>
      item.stage === "Replied" ? { ...item, stage: "Answered" } : item,
    ),
  ),
  board: boardSchema,
  messages: z.array(messageSchema),
  tasks: z.array(taskSchema),
  notifications: z.array(notificationSchema),
  history: z.array(historySchema),
  /** Approvals on Home that the person has already answered. */
  approved: z.array(z.string()),
  /** The answer to the open conversation, once sent. */
  replySent: z.string(),
  heroLater: z.string(),
  /** The results the person's own account started with. Null is the busy example account. */
  setupRows: z.array(z.number()).nullable().default(null),
});
export type Work = z.infer<typeof workSchema>;

function initialWork(pipeline: PipelineKey): Work {
  const data = DATA[pipeline];
  return {
    items: data.items,
    board: data.board,
    messages: (data.board[0]?.cards ?? []).map((card) => ({
      id: card.id,
      about: card.name,
      when: card.when,
      status: "waiting" as const,
      sendAt: "",
      draft: draftFor(pipeline, card),
    })),
    tasks: data.tasks.map((task) => ({ ...task, done: false })),
    notifications: data.notifications,
    history: data.history,
    approved: [],
    replySent: "",
    heroLater: "",
    setupRows: null,
  };
}

const stores = Object.fromEntries(
  PIPELINE_KEYS.map((key) => [
    key,
    createStore<Work>(initialWork(key), { key: `work-1-${key}`, schema: workSchema }),
  ]),
) as Record<PipelineKey, LedgerStore<Work>>;

export const workStore = (pipeline: PipelineKey): LedgerStore<Work> => stores[pipeline];

/** Applies a change and returns a function that takes it back. */
export function changeWork(pipeline: PipelineKey, change: (work: Work) => Work): () => void {
  const store = stores[pipeline];
  const before = store.get();
  store.set((work) => {
    const next = change(work);
    return work.setupRows && next.setupRows
      ? followUp(pipeline, work, next, log)
      : settle(pipeline, work, next);
  });
  return () => store.set(before);
}

let entryCount = 0;
export function historyEntry(title: string, detail: string, by = "You"): HistoryEntry {
  entryCount += 1;
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return {
    id: `you-${now.getTime()}-${entryCount}`,
    time,
    title,
    detail,
    by,
    action: { kind: "none" },
  };
}

export function log(work: Work, title: string, detail: string, by?: string): Work {
  return { ...work, history: [historyEntry(title, detail, by), ...work.history] };
}

export function setStage(work: Work, name: string, stage: string): Work {
  return {
    ...work,
    items: work.items.map((item) => (item.name === name ? { ...item, stage } : item)),
  };
}

/** Moves a card to another column. With `at` it lands at that place in the column. */
export function moveCard(work: Work, cardId: string, columnId: string, at = 0): Work {
  const card = work.board.flatMap((column) => column.cards).find((entry) => entry.id === cardId);
  if (!card) return work;
  const board = work.board.map((column) => {
    const cards = column.cards.filter((entry) => entry.id !== cardId);
    if (column.id !== columnId) return { ...column, cards };
    const placed =
      cards.length < column.cards.length ? card : cardIn(card, columnId, work.setupRows !== null);
    return { ...column, cards: [...cards.slice(0, at), placed, ...cards.slice(at)] };
  });
  return { ...work, board };
}

/** A thank you to a customer must not put that customer back to "Sent". */
const NOT_SENT_YET = ["New", "Written", "Ready"];

export function sendMessage(
  pipeline: PipelineKey,
  id: string,
  sendAt = "",
  sent?: Draft,
): () => void {
  return changeWork(pipeline, (work) => {
    const message = work.messages.find((entry) => entry.id === id);
    if (!message) return work;
    const messages = work.messages.map((entry) =>
      entry.id === id
        ? {
            ...entry,
            status: sendAt ? ("scheduled" as const) : ("sent" as const),
            sendAt,
            sent,
            quiet: false,
          }
        : entry,
    );
    const next = { ...work, messages };
    if (sendAt) return log(next, `You planned the message to ${message.draft.to}`, sendAt);
    const target = work.board[1]?.id;
    const moved = target ? moveCard(next, id, target) : next;
    const first = work.items.some(
      (item) => item.name === message.about && NOT_SENT_YET.includes(item.stage ?? ""),
    );
    return log(
      first ? setStage(moved, message.about, "Sent") : moved,
      `You sent the message to ${message.draft.to}`,
      message.about,
    );
  });
}

/** A number no other item had before, because tasks and links keep pointing at old ones. */
export const nextIndex = (pipeline: PipelineKey, work: Work) =>
  Math.max(
    -1,
    ...DATA[pipeline].items.map(({ index }) => index),
    ...work.items.map(({ index }) => index),
  ) + 1;

export function addItem(pipeline: PipelineKey, item: Omit<Item, "index">): () => void {
  return changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        items: [{ ...item, index: nextIndex(pipeline, work) }, ...work.items],
      },
      `You added ${item.name}`,
      item.why,
    ),
  );
}

export const waitingMessages = (work: Work) =>
  work.messages.filter((message) => message.status === "waiting" && !message.quiet);
export const openTasks = (work: Work) => work.tasks.filter((task) => !task.done);
export const freshNotifications = (work: Work) => work.notifications.filter((note) => note.fresh);
