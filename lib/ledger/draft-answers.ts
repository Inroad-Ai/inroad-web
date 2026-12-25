import { line, proof } from "./draft-parts";
import { plainDraft } from "./draft-plain";
import type { Draft, DraftLine, Item, PipelineKey } from "./types";
import { firstTimes } from "./work-reply-times";

interface Words {
  subject: string;
  body: string[];
  short: string[];
}

const ANSWER: Record<PipelineKey, Words> = {
  find: {
    subject: "Re: your answer",
    body: [
      "Thank you for writing back. You asked at a good moment.",
      "I can show you the product on ten of your own conversations, so you see it work on real questions.",
      `Does ${firstTimes("find")} suit you? Twenty minutes is enough.`,
    ],
    short: [
      "Thank you for writing back.",
      `Does ${firstTimes("find")} suit you for twenty minutes?`,
    ],
  },
  job: {
    subject: "Re: your answer",
    body: [
      "Thank you for writing back. I would like to talk.",
      "I can walk you through one project from the first test to the last screen.",
      `I am free on ${firstTimes("job")}. Which one is easier for you?`,
    ],
    short: ["Thank you for writing back.", `I am free on ${firstTimes("job")}.`],
  },
  meet: {
    subject: "Re: your answer",
    body: [
      "Thank you for writing back. I was glad to see your name.",
      "I would like to hear how you do it, and I will bring what went wrong on my side as well.",
      `Is ${firstTimes("meet")} a good time for a short call?`,
    ],
    short: [
      "Thank you for writing back.",
      `Is ${firstTimes("meet")} a good time for a short call?`,
    ],
  },
  map: {
    subject: "Re: your answer",
    body: [
      "Thank you for taking the time to answer.",
      "Your words go into my brief exactly as you wrote them, and I leave out your name if you prefer.",
      "May I come back to you with one more question next week?",
    ],
    short: ["Thank you for your answer.", "May I use it in my brief without your name?"],
  },
};

const THANKS: Words = {
  subject: "Thank you",
  body: [
    "Thank you for your time and for saying yes.",
    "I will send you what I promised this week, so you do not have to ask for it.",
    "If anything is not clear, write to me. I answer the same day.",
  ],
  short: ["Thank you for saying yes.", "What I promised comes this week."],
};

const AFTER: Words = {
  subject: "Thank you for the call",
  body: [
    "Thank you for your time. It helped me a lot to hear how you do it.",
    "I will send you what I promised this week, so you do not have to ask for it.",
    "If a question comes up before then, write to me. I answer the same day.",
  ],
  short: ["Thank you for your time.", "What I promised comes this week."],
};

/** For somebody who asked to hear from you later. It offers no call. */
const later = (day: string): Words => {
  const when = /^\d/.test(day) ? `on ${day}` : day.toLowerCase();
  return {
    subject: "Re: your answer",
    body: [
      "Thank you for telling me when it suits you.",
      `You asked me to write again ${when}, so I will, and not before.`,
      "If something changes sooner, one line from you is enough.",
    ],
    short: ["Thank you for telling me when it suits you.", `I will write again ${when}.`],
  };
};

const lines = (texts: string[]): DraftLine[] =>
  texts.map((text, index) => line(text, index === 0 ? "S1" : index === 1 ? "S2" : ""));

function follow(pipeline: PipelineKey, item: Item, words: Words, step: string): Draft {
  const first = plainDraft(pipeline, item);
  return {
    ...first,
    subject: words.subject,
    groups: [
      {
        title: "What happened so far",
        proofs: [
          proof(
            "S1",
            step,
            `${item.name} is now in ${item.stage ?? "your list"}.`,
            "Your own list",
          ),
          proof(
            "S2",
            "Why you wrote",
            item.why,
            first.groups[0]?.proofs[0]?.source ?? "Their website",
          ),
        ],
      },
    ],
    body: lines(words.body),
    short: lines(words.short),
    leftOut: { text: "How long you waited.", reason: "Left out. It sounds like a complaint." },
  };
}

export const answerDraft = (pipeline: PipelineKey, item: Item, day = "") =>
  follow(pipeline, item, day ? later(day) : ANSWER[pipeline], "They wrote back");
export const thanksDraft = (pipeline: PipelineKey, item: Item) =>
  follow(pipeline, item, THANKS, "They said yes");

const PROMISED = /\b(promis|send|sent|share|introduce|will)/i;

/** The thank you right after a call. It stands on what the person told us. */
export function afterDraft(pipeline: PipelineKey, item: Item, told: string): Draft {
  const words = PROMISED.test(told)
    ? AFTER
    : {
        ...AFTER,
        body: AFTER.body.filter((text) => !/promised/.test(text)),
        short: AFTER.short.slice(0, 1),
      };
  const draft = follow(pipeline, item, words, "You talked");
  const second = draft.groups[0]?.proofs[1];
  return {
    ...draft,
    groups: [
      {
        title: "What happened so far",
        proofs: [
          proof(
            "S1",
            "You talked",
            `You had a call with ${draft.to || item.name}.`,
            "Your calendar",
          ),
          told ? proof("S2", "You told us", told, "Your words after the call") : second,
        ].filter((entry) => entry !== undefined),
      },
    ],
  };
}
