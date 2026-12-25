import { z } from "zod";

import { NO_WISHES, TONES, applyWishes, editText, readEdit } from "./draft-refine";
import type { Wishes } from "./draft-refine";
import { perPipeline } from "./per-pipeline";
import { draftSchema } from "./schemas";
import type { Draft, PipelineKey } from "./types";
import { chooseLines } from "./words-example";
import { wordsStores, changeWords } from "./words-store";
import { firstTimes } from "./work-reply-times";
import { changeWork, log, sendMessage, workStore } from "./work";
import type { Message, Work } from "./work";

const changeSchema = z.object({
  tone: z.enum(TONES),
  added: z.array(z.string()),
  removed: z.array(z.string()),
  /** The text the wishes work on. A text edited by hand becomes the new one. */
  base: draftSchema,
});
type Change = z.infer<typeof changeSchema>;
const bookSchema = z.record(z.string(), changeSchema);

/** What was asked for each message, by message id. */
export const writingStores = perPipeline<Record<string, Change>>("writing", bookSchema, () => ({}));

const both = (first: () => void, second: () => void) => () => {
  second();
  first();
};

/** The message without the writing rules, which are only laid over it to show or send it. */
const rawDraft = (pipeline: PipelineKey, { id, draft }: Message): Draft =>
  workStore(pipeline)
    .get()
    .messages.find((entry) => entry.id === id)?.draft ?? draft;

function changeFor(pipeline: PipelineKey, message: Message): Change {
  const saved = writingStores.of(pipeline).get()[message.id];
  if (saved) return saved;
  const draft = rawDraft(pipeline, message);
  const { setupRows } = workStore(pipeline).get();
  const body = setupRows ? draft.body : chooseLines(draft.body, wordsStores.of(pipeline).get());
  return { ...NO_WISHES, base: { ...draft, body } };
}

export const wishesOf = (pipeline: PipelineKey, message: Message): Wishes =>
  changeFor(pipeline, message);

const putDraft = (work: Work, id: string, change: Partial<Message>): Work => ({
  ...work,
  messages: work.messages.map((entry) =>
    entry.id === id ? { ...entry, ...change, quiet: false } : entry,
  ),
});

/** Changes how a message sounds. The proofs stay, because only whole lines come and go. */
export function setWishes(
  pipeline: PipelineKey,
  message: Message,
  wishes: Wishes,
  subject?: string,
): () => void {
  const change = changeFor(pipeline, message);
  const base = subject ? { ...change.base, subject } : change.base;
  const undoBook = writingStores.change(pipeline, (book) => ({
    ...book,
    [message.id]: { ...wishes, base },
  }));
  const undoWork = changeWork(pipeline, (work) =>
    putDraft(work, message.id, {
      draft: {
        ...rawDraft(pipeline, message),
        subject: base.subject,
        body: applyWishes(base, wishes),
      },
      touched: message.touched ?? "wishes",
      cut: wishes.removed.filter((text) => !wishes.added.includes(text)),
    }),
  );
  return both(undoBook, undoWork);
}

/** Puts the free times of this week in a message that waits, unless it names a time already. */
export function offerTimes(pipeline: PipelineKey, id: string): void {
  const message = workStore(pipeline)
    .get()
    .messages.find((entry) => entry.id === id && entry.status === "waiting");
  const times = firstTimes(pipeline);
  if (!message || !times || /\d{1,2}:\d{2}/.test(editText(message.draft))) return;
  const wishes = wishesOf(pipeline, message);
  setWishes(pipeline, message, {
    ...wishes,
    added: [...wishes.added, `I am free on ${times}, if you would like to talk.`],
  });
}

/** Saves what the person typed in the message itself. */
export function saveEdit(
  pipeline: PipelineKey,
  message: Message,
  text: string,
  subject: string,
): () => void {
  const draft = readEdit(message.draft, text, subject);
  const undoBook = writingStores.change(pipeline, (book) => ({
    ...book,
    [message.id]: { ...NO_WISHES, base: draft },
  }));
  const undoWork = changeWork(pipeline, (work) =>
    log(
      putDraft(work, message.id, { draft, touched: "text", cut: [] }),
      `You changed the message to ${draft.to}`,
      draft.subject,
    ),
  );
  return both(undoBook, undoWork);
}

/**
 * Puts a line in the writing rules, so every message that waits has it. A text written by hand does
 * not follow the rules, so it gets the line as a wish.
 */
export function alwaysWrite(
  pipeline: PipelineKey,
  text: string,
  from: string,
): { others: number; undo: () => void } {
  const { own } = wordsStores.of(pipeline).get();
  const rule = `Always write: ${text}`;
  const undos = own.includes(rule) ? [] : [changeWords(pipeline, { own: [...own, rule] }, rule)];
  const others = workStore(pipeline)
    .get()
    .messages.filter(
      (message) =>
        message.status === "waiting" &&
        !message.quiet &&
        message.id !== from &&
        !message.draft.body.some((line) => line.text === text),
    );
  for (const message of others.filter(({ touched }) => touched === "text")) {
    const wishes = wishesOf(pipeline, message);
    undos.push(setWishes(pipeline, message, { ...wishes, added: [...wishes.added, text] }));
  }
  return { others: others.length, undo: () => undos.reverse().forEach((undo) => undo()) };
}

/** Takes a planned message back, so it waits to be read again. */
export const takeBack = (pipeline: PipelineKey, message: Message) =>
  changeWork(pipeline, (work) =>
    log(
      {
        ...work,
        messages: work.messages.map((entry) =>
          entry.id === message.id
            ? { ...entry, status: "waiting" as const, sendAt: "", quiet: false }
            : entry,
        ),
      },
      `You took back the message to ${message.draft.to}`,
      message.about,
    ),
  );

const isOpen = (message: Message) => message.status === "waiting" || message.status === "scheduled";

/** Messages to read, in order. Planned ones come last. A quiet one is only there while it is open. */
export function queueOf(work: Work, reading: string[] = []): Message[] {
  const open = work.messages.filter(
    (message) => isOpen(message) && (!message.quiet || reading.includes(message.id)),
  );
  return [
    ...open.filter((message) => message.status === "waiting"),
    ...open.filter((message) => message.status === "scheduled"),
  ];
}

/** The one that opens by itself: the first we have a public address for. */
export const firstToRead = (queue: Message[]) =>
  queue.find((message) => message.draft.email && message.draft.emailState !== "Not public") ??
  queue[0];

/** The message after this one, going round. Null when no other one waits. */
export function nextToRead(queue: Message[], id: string): Message | null {
  const at = queue.findIndex((message) => message.id === id);
  const after = [...queue.slice(at + 1), ...queue.slice(0, Math.max(0, at))];
  return after.find((message) => message.status === "waiting") ?? null;
}

/**
 * Drops a message with a reason. A first message takes its company or person off the list too.
 * A follow-up only drops the letter, because the talk itself goes on.
 */
export function dropMessage(pipeline: PipelineKey, message: Message, reason: string): () => void {
  return changeWork(pipeline, (work) => {
    const first = work.board[0]?.cards.some((card) => card.id === message.id) ?? false;
    const next: Work = {
      ...work,
      messages: work.messages.map((entry) =>
        entry.id === message.id ? { ...entry, status: "skipped" as const, sendAt: "" } : entry,
      ),
      board: work.board.map((column, index) =>
        index === 0
          ? { ...column, cards: column.cards.filter((card) => card.id !== message.id) }
          : column,
      ),
      items: first ? work.items.filter((item) => item.name !== message.about) : work.items,
    };
    return log(
      next,
      first ? `You left out ${message.about}` : `You dropped the message to ${message.draft.to}`,
      reason || "No reason given",
    );
  });
}

/** A sending time inside a sentence: "tomorrow 09:00", "on Thursday 09:00". */
export const sayTime = (time: string) =>
  /^To(day|morrow)/.test(time) ? `${time.charAt(0).toLowerCase()}${time.slice(1)}` : `on ${time}`;

export { sendMessage };
