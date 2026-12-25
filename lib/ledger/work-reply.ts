import { z } from "zod";

import { NO_WISHES, readEdit, readRefine } from "./draft-refine";
import { perPipeline } from "./per-pipeline";
import { NEXT_WISH } from "./setup-rewrite";
import type { Draft, DraftLine, PipelineKey } from "./types";
import { changeWork, log } from "./work";
import type { Work } from "./work";
import { CALENDAR, firstPicked, readDays, timeLine, withTimes } from "./work-reply-times";
import { MAIN, threadFor } from "./work-threads";

const answerSchema = z.object({
  greeting: z.string(),
  lines: z.array(z.object({ text: z.string(), proofId: z.string() })),
  /** The times in the answer, such as "Thu 7 11:00". */
  picked: z.array(z.string()),
  /** Lines the person added, shown in green. */
  added: z.array(z.string()),
  status: z.enum(["open", "scheduled", "sent"]),
  sendAt: z.string(),
  /** Written by hand. The writing rules leave it alone. */
  edited: z.boolean().optional(),
  /** Lines of a writing rule that the person took out here. */
  cut: z.array(z.string()).optional(),
});
export type Answer = z.infer<typeof answerSchema>;

export const answerStores = perPipeline<Record<string, Answer>>(
  "answers",
  z.record(z.string(), answerSchema),
  () => ({}),
);

export function firstAnswer(pipeline: PipelineKey, id: string): Answer {
  const thread = threadFor(pipeline, id);
  return {
    greeting: `Hi ${thread.who.split(" ")[0] ?? thread.who},`,
    lines: thread.reply,
    picked: id === MAIN ? firstPicked(pipeline) : [],
    added: [],
    status: "open",
    sendAt: "",
  };
}

/** Saves a change to an answer. Returns undo. */
export const setAnswer = (pipeline: PipelineKey, id: string, next: Answer) =>
  answerStores.change(pipeline, (book) => ({ ...book, [id]: next }));

export function pickTimes(pipeline: PipelineKey, answer: Answer, picked: string[]): Answer {
  return { ...answer, picked, lines: withTimes(answer.lines, timeLine(pipeline, picked)) };
}

const WARM = "It was good to read your answer.";
const QUESTIONS =
  "My four questions: what made you start again, what you kept, what you would buy instead of build, and who you would hire first.";
const NUMBER = "One more thing: how many of your clinics pay for each patient now?";

const addLine = (answer: Answer, line: string): Answer => ({
  ...answer,
  lines: [...answer.lines, { text: line, proofId: "" }],
  added: [...answer.added, line],
});

export type AnswerChange = { ok: true; answer: Answer; said: string } | { ok: false; why: string };

/** Shortens every line to its first sentence. The offered times stay whole. */
const shorter = (lines: DraftLine[]) =>
  lines.map((line) =>
    line.proofId === CALENDAR
      ? line
      : { ...line, text: /^.*?[.?](?=\s|$)/.exec(line.text)?.[0] ?? line.text },
  );

function changeOne(pipeline: PipelineKey, answer: Answer, text: string): AnswerChange {
  const days = readDays(pipeline, text, answer.picked);
  if (days)
    return { ok: true, answer: pickTimes(pipeline, answer, days), said: "The times are new." };
  if (pipeline === "meet" && /\bfour\b/i.test(text)) {
    const lines = answer.lines.map((line) =>
      line.proofId === "Y1" ? { ...line, text: QUESTIONS } : line,
    );
    return { ok: true, answer: { ...answer, lines }, said: "It asks four questions now." };
  }
  if (/^ask (them )?for (a|one) number/i.test(text.trim())) {
    if (answer.added.includes(NUMBER)) return { ok: false, why: "It asks for a number already." };
    return { ok: true, answer: addLine(answer, NUMBER), said: "It asks for one number too." };
  }
  const about = /^ask (?:them |also )?(?:for|about) (.+?)[.?]*$/i.exec(text.trim())?.[1];
  if (about)
    return {
      ok: true,
      answer: addLine(answer, `Could you also tell me about ${about}?`),
      said: "Added one question.",
    };
  const read = readRefine(text, NO_WISHES, answer.lines);
  if (!read.ok) return read;
  const { tone, added, removed } = read.wishes;
  const kept = answer.lines.filter((line) => !removed.includes(line.text));
  const toned =
    tone === "Warmer"
      ? [{ text: WARM, proofId: "" }, ...kept]
      : tone === "Shorter"
        ? shorter(kept)
        : kept;
  const next = added.reduce(addLine, { ...answer, lines: toned });
  if (JSON.stringify(next) !== JSON.stringify(answer))
    return { ok: true, answer: next, said: read.said };
  return {
    ok: false,
    why: read.subject
      ? "An answer in a thread has no subject of its own."
      : "It is like that already.",
  };
}

const NEXT_OFFER = /\s*(?:,|\band\b|\bthen\b)+\s*(?=(?:offer|suggest|propose|only)\b)/i;

/** Reads what the person typed or said about the answer. Every part is done, or we say which not. */
export function changeAnswer(pipeline: PipelineKey, answer: Answer, text: string): AnswerChange {
  const parts = text
    .split(NEXT_WISH)
    .flatMap((part) => part.split(NEXT_OFFER))
    .filter((part) => part.trim());
  if (parts.length < 2) return changeOne(pipeline, answer, text);
  const said: string[] = [];
  let next = answer;
  let missed = false;
  for (const part of parts) {
    const read = changeOne(pipeline, next, part);
    if (read.ok) {
      next = read.answer;
      said.push(read.said);
    } else missed = true;
  }
  if (!said.length) return changeOne(pipeline, answer, text);
  if (missed) said.push("One part of it we did not understand, so that part is not done.");
  return { ok: true, answer: next, said: said.join(" ") };
}

/** The answer as the text field shows it. */
export const answerText = (answer: Answer) =>
  [answer.greeting, ...answer.lines.map((line) => line.text)].join("\n\n");

export function editAnswer(answer: Answer, text: string): Answer {
  const draft: Draft = {
    to: "",
    role: "",
    email: "",
    emailState: "",
    emailNote: "",
    subject: "",
    greeting: answer.greeting,
    groups: [],
    body: answer.lines,
    short: [],
    leftOut: { text: "", reason: "" },
  };
  const { greeting, body } = readEdit(draft, text, "");
  const lines: DraftLine[] = body;
  return { ...answer, greeting, lines, added: [], edited: true };
}

const setTasks = (work: Work, done: boolean): Work => ({
  ...work,
  tasks: work.tasks.map((task) =>
    task.action.kind === "page" && task.action.page === "reply" ? { ...task, done } : task,
  ),
});

/** Sends the answer, now or later. The main one also closes its task and the step on Home. */
export function sendAnswer(
  pipeline: PipelineKey,
  id: string,
  answer: Answer,
  sendAt = "",
): () => void {
  const { who, about } = threadFor(pipeline, id);
  const undoAnswer = setAnswer(pipeline, id, {
    ...answer,
    status: sendAt ? "scheduled" : "sent",
    sendAt,
  });
  const undoWork = changeWork(pipeline, (work) =>
    log(
      id === MAIN ? setTasks({ ...work, replySent: sendAt || "Sent" }, true) : work,
      sendAt ? `You planned the answer to ${who}` : `You answered ${who}`,
      sendAt || about,
    ),
  );
  return () => {
    undoWork();
    undoAnswer();
  };
}

/** Stops a planned answer, so it waits again. */
export function stopAnswer(pipeline: PipelineKey, id: string, answer: Answer): () => void {
  const undoAnswer = setAnswer(pipeline, id, { ...answer, status: "open", sendAt: "" });
  const undoWork = changeWork(pipeline, (work) =>
    log(
      id === MAIN ? setTasks({ ...work, replySent: "" }, false) : work,
      `You took back the answer to ${threadFor(pipeline, id).who}`,
      "It waits for you again",
    ),
  );
  return () => {
    undoWork();
    undoAnswer();
  };
}

/** True once an answer went out that asks if we may use the name. A planned one did not ask yet. */
export const askedForName = (book: Record<string, Answer>, id: string): boolean => {
  const answer = book[id];
  return (
    answer?.status === "sent" &&
    /\b(?:quote|name) you\b|\byour name\b|\bby name\b/i.test(answerText(answer))
  );
};
