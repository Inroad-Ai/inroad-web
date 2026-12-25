import { isNewAccount } from "./account";
import { DATA, INFO } from "./data";
import type { DraftLine, PipelineKey } from "./types";
import type { Work } from "./work";
import { waitingMessages } from "./work";
import { onTheWay } from "./work-approvals";
import type { HomeNotes } from "./work-home";
import { AFTER } from "./work-ids";
import { mainCallOver } from "./work-settled";

export type StepTarget =
  { kind: "page"; page: "reply" | "prep" | "changes" } | { kind: "message"; id: string };

export interface NextStep {
  id: string;
  /** How the step is named once it is put off. */
  name: string;
  tag: string;
  title: string;
  quote: string;
  /** Where the quote was read, when the person did not write it to us. */
  from?: string;
  person: string;
  who: string;
  note: string;
  preview: DraftLine[];
  button: string;
  target: StepTarget;
  chart?: number[];
}

function firstStep(pipeline: PipelineKey): NextStep {
  const { hero, thread } = DATA[pipeline];
  const isMap = pipeline === "map";
  return {
    id: isMap ? "changes" : "reply",
    name: isMap ? "What changed since Friday" : `Your answer to ${hero.person}`,
    tag: hero.tag,
    title: hero.title,
    quote: hero.quote,
    person: hero.person,
    who: hero.who.replace(/&nbsp;/g, " "),
    note: hero.note,
    preview: isMap ? [] : thread.reply.slice(0, 2),
    button: hero.button,
    target: { kind: "page", page: isMap ? "changes" : "reply" },
    chart: hero.chart,
  };
}

function farahStep(): NextStep {
  const { thread } = DATA.map;
  return {
    id: "reply",
    name: `Your answer to ${thread.who}`,
    tag: `${thread.who} answered this morning`,
    title: "Farah told you why Clearwell changed its price",
    quote: thread.messages.at(-1)?.text ?? "",
    person: thread.who,
    who: thread.role,
    note: "I wrote a thank you with one more question.",
    preview: thread.reply.slice(0, 2),
    button: "Read the answer",
    target: { kind: "page", page: "reply" },
  };
}

function prepStep(pipeline: PipelineKey): NextStep[] {
  const prep = DATA[pipeline].prep;
  if (!prep) return [];
  return [
    {
      id: "prep",
      name: `Your call with ${prep.who}`,
      tag: prep.when,
      title: `Get ready for your call with ${prep.who}`,
      quote: "",
      person: prep.who,
      who: prep.role,
      note: "I picked three things to say, each with its proof.",
      preview: prep.say.slice(0, 2).map(({ title, proofId }) => ({ text: `${title}.`, proofId })),
      button: "Prepare for the call",
      target: { kind: "page", page: "prep" },
    },
  ];
}

/** Pages and notes of the person themselves. Nobody else said these words. */
const OWN_SOURCE = /^(Your|Our)\b/;

/** Everything that waits for the person, most urgent first. */
function allSteps(pipeline: PipelineKey, work: Work): NextStep[] {
  const word = INFO[pipeline].draftWord;
  const waiting = waitingMessages(work);
  const messages = waiting.map(({ id, about, draft }): NextStep => {
    const isAfter = id.startsWith(AFTER);
    const said = draft.groups
      .flatMap((group) => group.proofs)
      .find(({ source }) => !OWN_SOURCE.test(source));
    return {
      id,
      name: `The ${word} to ${draft.to}`,
      tag:
        waiting.length === 1
          ? `One ${word} is ready to read`
          : `The first of ${waiting.length} ${word}s`,
      title: isAfter
        ? "You talked. A thank you is ready"
        : `Your ${word} to ${draft.to}${about === draft.to ? "" : ` at ${about}`}`,
      quote: isAfter ? "" : (said?.quote ?? ""),
      from: said?.source,
      person: draft.to,
      who: draft.role,
      note: "Every line shows what it is based on.",
      preview: draft.body.slice(0, 2),
      button: `Read the ${word}`,
      target: { kind: "message", id },
    };
  });
  if (isNewAccount(work)) return messages;
  const answer = pipeline === "map" ? farahStep() : firstStep(pipeline);
  return [
    ...(pipeline === "map" ? [firstStep(pipeline)] : []),
    ...(work.replySent ? [] : [answer]),
    ...messages,
    ...(mainCallOver(pipeline, work) ? [] : prepStep(pipeline)),
  ];
}

/** The one thing to do now, or null when nothing is left. */
export function nextStep(pipeline: PipelineKey, work: Work, notes: HomeNotes): NextStep | null {
  const away = new Set([...notes.seen, ...notes.later.map((entry) => entry.id)]);
  return allSteps(pipeline, work).find((step) => !away.has(step.id)) ?? null;
}

const count = (total: number, one: string, many: string) =>
  `${total === 1 ? "one" : total} ${total === 1 ? one : many}`;

/** The sentence under "Good morning". Shipped until something is done, then counted. */
export function greetingFor(pipeline: PipelineKey, work: Work): string {
  const data = DATA[pipeline];
  const { draftWord } = INFO[pipeline];
  const waiting = waitingMessages(work).length;
  if (isNewAccount(work) && !waiting) {
    const [last] = onTheWay(work);
    if (!last) return "Nothing waits for you";
    return last.sent ? `${last.title}, we watch for a reply` : last.title;
  }
  const before = data.board[0]?.cards.length ?? 0;
  if (!isNewAccount(work) && !work.replySent && waiting === before && !work.approved.length)
    return data.greeting;
  const parts = [
    ...(work.replySent || isNewAccount(work) ? [] : ["one reply"]),
    ...(waiting ? [count(waiting, draftWord, `${draftWord}s`)] : []),
  ];
  if (!parts.length) return "Everything is answered, and nothing waits for you";
  const text = `${parts.join(" and ")} ${parts.length === 1 && (waiting === 1 || !waiting) ? "waits" : "wait"} for you`;
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}
