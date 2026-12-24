import type { Draft } from "./types";

export const TONES = ["Like me", "Friendly", "Direct", "Formal"] as const;
export type Tone = (typeof TONES)[number];

export interface Avoid {
  word: string;
  /** What we write in its place. Empty means we leave the word out. */
  instead: string;
}

export interface WordRules {
  short: boolean;
  theirWords: boolean;
  freeTime: boolean;
  warm: boolean;
  noFriday: boolean;
  tone: Tone;
  avoid: Avoid[];
  own: string[];
  /** Learnt from a pasted email. Empty means the usual one. */
  hello: string;
  goodbye: string;
}

export interface ExampleLine {
  text: string;
  /** Changed or added by a rule. */
  fresh: boolean;
}

export interface Example {
  greeting: ExampleLine;
  lines: ExampleLine[];
  end: ExampleLine[];
  words: number;
  /** Words to avoid that were found and changed here. */
  changed: string[];
}

const line = (text: string, fresh = false): ExampleLine => ({ text, fresh });
const escaped = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The letters around the word must not be letters, so "art" does not match in "start". */
const finder = (word: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escaped(word)}(?![\\p{L}\\p{N}])`, "giu");

export function avoidWords(text: string, avoid: Avoid[]): { text: string; changed: string[] } {
  const changed: string[] = [];
  const next = avoid.reduce((current, { word, instead }) => {
    if (!word.trim() || !finder(word).test(current)) return current;
    changed.push(word);
    return current
      .replace(finder(word), (found) => {
        const upper = found.charAt(0) !== found.charAt(0).toLowerCase();
        return upper ? instead.charAt(0).toUpperCase() + instead.slice(1) : instead;
      })
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([.,?])/g, "$1")
      .trim();
  }, text);
  return { text: next.charAt(0).toUpperCase() + next.slice(1), changed };
}

const LONG_FORMS: [RegExp, string][] = [
  [/\bWant\b/g, "Would you like"],
  [/\bCould I\b/g, "May I"],
  [/\bcan send\b/g, "would be glad to send"],
  [/\bWould that help\?/g, "Would that be useful to you?"],
];

const PLAIN_FORMS: [RegExp, string][] = [
  [/\bWould a list of (.+) help(?: in .+)?\?/g, "Do you want a list of $1?"],
  [/\bCould I show you/g, "Can I show you"],
  [/\bWould the questions help\?/g, "Do you want them?"],
  [/\bWould that help\?/g, "Do you want them?"],
  [/\bDid you ever try/g, "Did you try"],
  [/^Want a list/g, "Do you want a list"],
];

function speak(text: string, tone: Tone): string {
  const forms = tone === "Formal" ? LONG_FORMS : tone === "Direct" ? PLAIN_FORMS : [];
  return forms.reduce((current, [from, to]) => current.replace(from, to), text);
}

/** What a rule in the person's own words does to the example, when we can show it. */
export function readOwnRule(rule: string): {
  avoid?: Avoid;
  thanks?: boolean;
  firstName?: boolean;
} {
  const word =
    /(?:never|do not|don't|no longer|stop)\s+(?:use|say|write|using|saying)\s+(?:the\s+)?(?:words?\s+)?["']?([\p{L}\p{N} -]+?)["']?[.\s]*$/iu.exec(
      rule,
    )?.[1];
  if (word) return { avoid: { word: word.trim().toLowerCase(), instead: "" } };
  if (/thank/i.test(rule)) return { thanks: true };
  if (/first name/i.test(rule)) return { firstName: true };
  return {};
}

export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** The same message, written with these rules. */
export function writeExample(draft: Draft, rules: WordRules, name: string): Example {
  const first = draft.to.split(" ")[0] ?? draft.to;
  const own = rules.own.map(readOwnRule);
  const changed: string[] = [];
  const clean = (text: string, fresh = false): ExampleLine => {
    const spoken = speak(text, rules.tone);
    const done = avoidWords(spoken, rules.avoid);
    changed.push(...done.changed);
    return line(done.text, fresh || done.text !== text);
  };

  const written = (rules.short ? draft.short : draft.body).map((part) => part.text);
  const [one = "", two = "", ...rest] = written;
  const ordered = rules.theirWords ? written : [two, one, ...rest];
  const lines = ordered.map((text) => clean(text));
  if (rules.freeTime) lines.splice(-1, 0, clean("I am free on Tuesday at 11:00.", true));
  if (rules.warm) lines.unshift(clean("I hope the new year started well.", true));
  if (rules.tone === "Friendly") lines.push(clean("Either way, I like what you are doing.", true));
  if (own.some((rule) => rule.thanks)) lines.push(clean("Thank you for reading.", true));

  const greetings: Record<Tone, string> = {
    "Like me": rules.hello ? `${rules.hello} ${first},` : draft.greeting,
    Friendly: `Hello ${first},`,
    Direct: `${first},`,
    Formal: `Dear ${draft.to},`,
  };
  const greeting = greetings[rules.tone];
  const goodbye =
    rules.tone === "Formal"
      ? "Kind regards,"
      : rules.tone === "Friendly"
        ? "All the best,"
        : rules.tone === "Like me"
          ? rules.goodbye
          : "";
  const signed = own.some((rule) => rule.firstName) ? (name.split(" ")[0] ?? name) : name;
  return {
    greeting: line(greeting, greeting !== draft.greeting),
    lines: lines.filter((entry) => entry.text),
    end: [...(goodbye ? [line(goodbye, true)] : []), line(signed, signed !== name)],
    words: lines.reduce((sum, entry) => sum + countWords(entry.text), 0),
    changed: [...new Set(changed)],
  };
}

export interface Lesson {
  id: "short" | "long" | "hello" | "goodbye" | "warm" | "question";
  text: string;
  proof: string;
}

const HELLO = /^(hi|hey|hello|dear|good morning|salam|assalam o alaikum)\b/i;
const GOODBYE =
  /^(best|cheers|thanks|thank you|regards|kind regards|best regards|warm regards|all the best|take care|talk soon)[,.]?$/i;
const WARM = /\b(hope (you|this|the)|how are you|how have you been|happy new year)\b/i;

/** Reads how a pasted email is written: how it opens, how it ends, how long it is. */
export function learnFrom(email: string): Lesson[] {
  const rows = email
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);
  const body = rows.filter((row) => !/^(to|from|subject|date|cc):/i.test(row));
  const words = countWords(body.join(" "));
  if (words < 12) return [];
  const lessons: Lesson[] = [
    words <= 60
      ? { id: "short", text: "You write short emails", proof: `This one has ${words} words` }
      : { id: "long", text: "You take your time to explain", proof: `This one has ${words} words` },
  ];
  const hello = HELLO.exec(body[0] ?? "")?.[1];
  if (hello) {
    const said = hello.charAt(0).toUpperCase() + hello.slice(1).toLowerCase();
    lessons.push({ id: "hello", text: `You start with ${said}`, proof: body[0] ?? "" });
  }
  const bye = body.slice(-3).find((row) => GOODBYE.test(row));
  if (bye) {
    const said = bye.replace(/[,.]$/, "");
    lessons.push({ id: "goodbye", text: `You end with ${said}`, proof: bye });
  }
  const warm = body.find((row) => WARM.test(row));
  if (warm) lessons.push({ id: "warm", text: "You open with a warm line", proof: warm });
  const question = body
    .join(" ")
    .match(/[^.?]+\?/g)
    ?.at(-1);
  if (question)
    lessons.push({ id: "question", text: "You end with a question", proof: question.trim() });
  return lessons;
}

/** What the lessons change in the rules. */
export function rulesFromLessons(lessons: Lesson[]): Partial<WordRules> {
  const has = (id: Lesson["id"]) => lessons.find((lesson) => lesson.id === id);
  return {
    tone: "Like me",
    ...(has("short") ? { short: true } : {}),
    ...(has("long") ? { short: false } : {}),
    ...(has("warm") ? { warm: true } : {}),
    ...(has("hello") ? { hello: has("hello")?.text.replace("You start with ", "") } : {}),
    ...(has("goodbye") ? { goodbye: `${has("goodbye")?.text.replace("You end with ", "")},` } : {}),
  };
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "Goes out Monday to Thursday, between 08:00 and 17:00." */
export function sendWindow(
  days: boolean[],
  noFriday: boolean,
  from: number,
  until: number,
): string {
  const open = days.map((on, index) => on && !(noFriday && index === 4));
  const names = DAYS.filter((_, index) => open[index]);
  const start = open.indexOf(true);
  const inRow = names.length > 2 && names.every((_, step) => open[start + step]);
  const hour = (value: number) => `${String(value).padStart(2, "0")}:00`;
  if (!names.length) return "Nothing goes out. Every day is off in your settings.";
  const when = inRow ? `${names[0]} to ${names.at(-1)}` : `on ${names.join(" and ")}`;
  return `Goes out ${when}, between ${hour(from)} and ${hour(until)}.`;
}
