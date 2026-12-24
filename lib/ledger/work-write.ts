import { z } from "zod";

import { NO_WISHES, TONES, applyWishes, readEdit } from "./draft-refine";
import type { Wishes } from "./draft-refine";
import { perPipeline } from "./per-pipeline";
import { draftSchema } from "./schemas";
import type { Draft, PipelineKey } from "./types";
import { wordsStores, changeWords } from "./words-store";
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

const changeFor = (pipeline: PipelineKey, message: Message): Change =>
  writingStores.of(pipeline).get()[message.id] ?? { ...NO_WISHES, base: message.draft };

export const wishesOf = (pipeline: PipelineKey, message: Message): Wishes =>
  changeFor(pipeline, message);

const putDraft = (work: Work, id: string, draft: Draft): Work => ({
  ...work,
  messages: work.messages.map((entry) => (entry.id === id ? { ...entry, draft } : entry)),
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
      ...message.draft,
      subject: base.subject,
      body: applyWishes(base, wishes),
    }),
  );
  return both(undoBook, undoWork);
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
    log(putDraft(work, message.id, draft), `You changed the message to ${draft.to}`, draft.subject),
  );
  return both(undoBook, undoWork);
}

/** Puts a line in the writing rules and in every other message that still waits. */
export function alwaysWrite(
  pipeline: PipelineKey,
  text: string,
  from: string,
): { others: number; undo: () => void } {
  const { own } = wordsStores.of(pipeline).get();
  const undos = own.includes(text)
    ? []
    : [changeWords(pipeline, { own: [...own, text] }, `Always write: ${text}`)];
  const others = workStore(pipeline)
    .get()
    .messages.filter(
      (message) =>
        message.status === "waiting" &&
        message.id !== from &&
        !message.draft.body.some((line) => line.text === text),
    );
  for (const message of others) {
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
          entry.id === message.id ? { ...entry, status: "waiting" as const, sendAt: "" } : entry,
        ),
      },
      `You took back the message to ${message.draft.to}`,
      message.about,
    ),
  );

const isOpen = (message: Message) => message.status === "waiting" || message.status === "scheduled";

/** Messages to read, in order. Planned ones come last. */
export function queueOf(work: Work): Message[] {
  const open = work.messages.filter(isOpen);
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
