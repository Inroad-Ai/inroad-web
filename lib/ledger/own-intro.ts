import { z } from "zod";

import { createStore } from "./create-store";
import { aboutMeLine, reasonLine } from "./setup-own-lines";

export interface IntroLength {
  name: string;
  where: string;
}
export const INTRO_LENGTHS: IntroLength[] = [
  { name: "One line", where: "In a message" },
  { name: "Two lines", where: "At an event" },
  { name: "Half a minute", where: "In a call" },
];
export const INTRO_TONES = ["As written", "Warmer", "Less about work", "Say it simpler"];

const TEXTS: string[][] = [
  [
    "I am Nadia. I clean messy sensor data for a living, and I want to do it for the climate.",
    "Hello, I am Nadia. I love making messy sensor data make sense, and I would love to do it for the climate.",
    "I am Nadia, from Karachi. Our summers got too hot to ignore, so I want to help where I can.",
    "I am Nadia. I fix bad data. I want to fix it for the climate.",
  ],
  [
    "I am Nadia, a data engineer from Karachi. For five years I turned messy sensor data into something people can trust. Now I want to do that for a climate company.",
    "I am Nadia, and I come from Karachi. For five years I have helped teams trust their sensor data, and I enjoyed every messy bit of it. Now I hope to do the same for people who work on the climate.",
    "I am Nadia, from Karachi. Last summer we had 11 days above 40 degrees, and it changed what I care about. I want to spend my next years on that.",
    "I am Nadia, from Karachi. I take bad sensor data and make it good. Now I want to do that for a climate company.",
  ],
  [
    "I am Nadia, a data engineer from Karachi. For five years I turned messy sensor data into something people can trust. I also hired two data engineers, so I know what to ask. I want to use both for a climate company, and I am talking to founders to learn where it hurts.",
    "I am Nadia, and I come from Karachi. For five years I have helped teams trust their sensor data. I also hired two wonderful data engineers, so I know what to ask. I would love to use both for the climate, and I am here to listen to founders first.",
    "I am Nadia, from Karachi. Last summer we had 11 days above 40 degrees, and it changed what I care about. I like fixing things that are messy, and I like people who try hard things. So I am talking to climate founders to learn where it hurts.",
    "I am Nadia, from Karachi. I take bad sensor data and make it good. I did that for five years. I also hired two people for this work. Now I want to help a climate company, so I ask founders what is hard.",
  ],
];

const introSchema = z.object({
  length: z.number(),
  tone: z.number(),
  own: z.record(z.string(), z.string()),
  give: z.string(),
});
export type Intro = z.infer<typeof introSchema>;
export const introStore = createStore<Intro>(
  { length: 1, tone: 0, own: {}, give: "Two hours a month on sensor data" },
  { key: "own-intro", schema: introSchema },
);

interface Self {
  name: string;
  who: string;
  me: string;
  why: string;
}

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** An introduction from the person's own words in setup, in every length and tone. */
export function firstIntro(intro: Intro, { name, who, me, why }: Self): Intro {
  const hello = name ? `I am ${name}.` : "";
  const about = me ? aboutMeLine(me) : "";
  const reason = why
    ? reasonLine(why)
    : `I want to learn from ${who ? lower(who) : "people who do this"}.`;
  const ask = "Could I ask you three short questions?";
  const warm = name ? `Hello, I am ${name}.` : "Hello.";
  const line = (parts: string[]) => parts.filter(Boolean).join(" ");
  const texts = [
    [
      line([hello, about || reason]),
      line([warm, about || reason]),
      line([hello, reason]),
      line([about || reason]),
    ],
    [
      line([hello, about, reason]),
      line([warm, about, reason]),
      line([hello, reason, ask]),
      line([about, reason]),
    ],
    [
      line([hello, about, reason, ask]),
      line([warm, about, reason, "I would love to hear how you started.", ask]),
      line([hello, reason, "I would like to hear how you started.", ask]),
      line([about, reason, ask]),
    ],
  ];
  const own = Object.fromEntries(
    texts.flatMap((tones, length) => tones.map((text, tone) => [`${length}-${tone}`, text])),
  );
  return { ...intro, own, give: "" };
}

export const introKey = (intro: Pick<Intro, "length" | "tone">) => `${intro.length}-${intro.tone}`;
export const introText = (intro: Intro): string =>
  intro.own[introKey(intro)] ?? TEXTS[intro.length]?.[intro.tone] ?? "";

/** Seconds to say it, at a calm speed. */
export const secondsToSay = (text: string) =>
  Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 2.15));

export interface IntroChange {
  text?: string;
  length?: number;
  tone?: number;
  said: string;
}

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const tidy = (text: string) =>
  text
    .replace(/\s+/g, " ")
    .replace(/\s+([.,])/g, "$1")
    .replace(/,\s*\./g, ".")
    .trim();

function leaveOut(text: string, word: string): string | null {
  const name = escape(word);
  if (!new RegExp(`\\b${name}\\b`, "i").test(text)) return null;
  const phrase = new RegExp(
    `,?\\s+(?:and I come )?(?:from|in|at|for|about|of) (?:the |a |an )?${name}\\b`,
    "i",
  );
  const without = tidy(text.replace(phrase, ""));
  if (without !== text && !new RegExp(`\\b${name}\\b`, "i").test(without)) return without;
  const sentences = text.match(/[^.]+\./g) ?? [text];
  const kept = sentences.filter((sentence) => !new RegExp(`\\b${name}\\b`, "i").test(sentence));
  return kept.length ? tidy(kept.join(" ")) : null;
}

/** Changes the introduction the way the person asks. Says so when it did not understand. */
export function changeIntro(intro: Intro, request: string): IntroChange {
  const text = introText(intro);
  const ask = request.trim().replace(/[.!]+$/, "");
  const swap =
    /^(?:replace|change)\s+["“]?(.+?)["”]?\s+(?:with|to|by)\s+["“]?(.+?)["”]?$/i.exec(ask) ?? null;
  const instead = /^say\s+["“]?(.+?)["”]?\s+instead of\s+["“]?(.+?)["”]?$/i.exec(ask);
  const from = swap?.[1] ?? instead?.[2];
  const to = swap?.[2] ?? instead?.[1];
  if (from && to) {
    const found = new RegExp(`\\b${escape(from)}\\b`, "gi");
    if (!found.test(text)) return { said: `“${from}” is not in this version` };
    return { text: tidy(text.replace(found, to)), said: `It says “${to}” now` };
  }
  const out =
    /^(?:please )?(?:do not|don't|dont|never) (?:mention|say|talk about|name)\s+["“]?(.+?)["”]?$/i.exec(
      ask,
    ) ??
    /^(?:without|leave out|remove|drop|no|skip|take out)\s+(?:the (?:part|line|word) (?:about |of )?)?["“]?(.+?)["”]?$/i.exec(
      ask,
    );
  if (out?.[1]) {
    const next = leaveOut(text, out[1]);
    return next
      ? { text: next, said: `${out[1]} is left out` }
      : { said: `“${out[1]}” is not in this version, or it is all that is left` };
  }
  const add = /^(?:add|mention|also say|say that|say)\s+(?:that\s+)?(.+)$/i.exec(ask);
  if (/\bshort(er)?\b/i.test(ask)) {
    return intro.length > 0
      ? { length: intro.length - 1, said: "Here is the shorter one" }
      : { said: "This is the shortest one" };
  }
  if (/\blonger\b|\bmore detail/i.test(ask)) {
    return intro.length < 2
      ? { length: intro.length + 1, said: "Here is the longer one" }
      : { said: "This is the longest one" };
  }
  if (/\bwarm|\bfriendl|\bkind/i.test(ask)) return { tone: 1, said: "It sounds warmer now" };
  if (/less about work|\bpersonal/i.test(ask))
    return { tone: 2, said: "It is less about work now" };
  if (/\bsimpl|\beas(y|ier)|\bplain/i.test(ask))
    return { tone: 3, said: "It uses simpler words now" };
  if (add?.[1]) {
    const line = `${add[1].charAt(0).toUpperCase()}${add[1].slice(1)}.`;
    return { text: tidy(`${text} ${line}`), said: "Added at the end" };
  }
  return {
    said: "Try “do not mention Karachi”, “shorter”, or “replace five years with six years”",
  };
}

/** A sentence to try when there is no microphone. */
export const ABOUT_YOU =
  "I am Nadia, a data engineer from Karachi. For five years I made messy sensor data easy to trust. Now I want to do that for a climate company";

/** Turns what someone says about themselves into the three lengths. Returns a way back. */
export function introFrom(said: string): () => void {
  const before = introStore.get();
  const sentences = (said.match(/[^.?]+[.?]?/g) ?? [said])
    .map((part) => part.trim())
    .filter(Boolean);
  const upTo = (count: number) =>
    tidy(`${sentences.slice(0, count).join(" ")}.`.replace(/([.?])\.$/, "$1"));
  introStore.set({
    ...before,
    length: 1,
    tone: 0,
    own: { ...before.own, "0-0": upTo(1), "1-0": upTo(2), "2-0": upTo(sentences.length) },
  });
  return () => introStore.set(before);
}

interface IntroQuestion {
  ask: string;
  answer: string;
  /** Where the answer comes from. Empty for advice. */
  source: string;
}

/** For somebody who told us nothing about this yet: what a good answer has in it. */
export const FIRST_INTRO_QUESTIONS: IntroQuestion[] = [
  { ask: "Why this, and why now?", answer: "Name the one thing that made you start", source: "" },
  { ask: "What can you do for us?", answer: "Say one thing you can finish in a week", source: "" },
  {
    ask: "Are you looking for a job?",
    answer: "Say yes, no or not yet. All three are fine",
    source: "",
  },
];

export const INTRO_QUESTIONS: IntroQuestion[] = [
  {
    ask: "Why climate, and why now?",
    answer: "Last summer Karachi had 11 days above 40 degrees",
    source: "You told us, 24 December",
  },
  {
    ask: "What can you do for us?",
    answer: "Clean one messy sensor feed in a week",
    source: "Your work, 2025",
  },
  {
    ask: "Are you looking for a job?",
    answer: "Not yet. You want to learn first",
    source: "You told us, 24 December",
  },
];
