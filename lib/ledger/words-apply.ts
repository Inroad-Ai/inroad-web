import type { DraftLine, PipelineKey } from "./types";
import { withRules } from "./words-example";
import { laterDay } from "./work-links";
import type { Words } from "./words-store";
import type { Message, Work } from "./work";
import type { Answer } from "./work-reply";

const plain = ({ text, proofId }: DraftLine): DraftLine => ({ text, proofId });

/** A message the way it goes out: as it was written, with today's writing rules on top. */
export function messageNow(
  pipeline: PipelineKey,
  message: Message,
  words: Words,
  chosen = false,
): Message {
  if (message.status === "sent" || message.status === "scheduled")
    return message.sent ? { ...message, draft: message.sent } : message;
  if (message.touched === "text") return message;
  const { draft, cut = [] } = message;
  const own = chosen || message.touched === "wishes";
  const { greeting, lines } = withRules(pipeline, draft, words, own);
  const short = withRules(pipeline, { ...draft, body: draft.short }, words, true).lines;
  const stays = (entry: DraftLine) => !cut.includes(entry.text);
  const next = {
    ...draft,
    greeting,
    body: lines.filter(stays).map(plain),
    short: short.filter(stays).map(plain),
  };
  return JSON.stringify(next) === JSON.stringify(draft) ? message : { ...message, draft: next };
}

const done = new WeakMap<Work, { words: Words; messages: Message[] }>();

/** All messages with the writing rules in them. In setup the person saw every line already. */
export function followWords(pipeline: PipelineKey, work: Work, words: Words): Message[] {
  const before = done.get(work);
  if (before?.words === words) return before.messages;
  // Somebody who asked us to write later gets no times for this week.
  const wordsFor = ({ about }: Message) =>
    words.freeTime && laterDay(pipeline, work, about) ? { ...words, freeTime: false } : words;
  const next = work.messages.map((message) =>
    messageNow(pipeline, message, wordsFor(message), Boolean(work.setupRows)),
  );
  const messages = next.every((message, at) => message === work.messages[at])
    ? work.messages
    : next;
  done.set(work, { words, messages });
  return messages;
}

/** An answer that still waits, with the writing rules in it. */
export function answerNow(
  pipeline: PipelineKey,
  who: string,
  answer: Answer,
  words: Words,
): Answer {
  if (answer.status !== "open" || answer.edited) return answer;
  const draft = { to: who, greeting: answer.greeting, body: answer.lines };
  const { greeting, lines } = withRules(pipeline, draft, { ...words, short: true }, true);
  const cut = answer.cut ?? [];
  const next = {
    ...answer,
    greeting,
    lines: lines.filter((entry) => !cut.includes(entry.text)).map(plain),
  };
  return JSON.stringify(next) === JSON.stringify(answer) ? answer : next;
}

/** Remembers which lines of a rule the person took out of this one answer. */
export function keepCut(saved: Answer, shown: Answer, next: Answer): Answer {
  const texts = ({ lines }: Answer) => lines.map((entry) => entry.text);
  const now = texts(next);
  const byRule = texts(shown).filter((text) => !texts(saved).includes(text));
  const cut = [...(saved.cut ?? []), ...byRule].filter((text) => !now.includes(text));
  return { ...next, cut };
}
