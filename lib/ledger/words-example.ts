import { onDays } from "./day-words";
import type { Settings } from "./settings-store";
import type { Draft, DraftLine, PipelineKey } from "./types";
import { firstTimes } from "./work-reply-times";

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

const sentence = (text: string) => {
  const clean = text.trim().replace(/^["'“]|["'”]$/g, "");
  const ended = /[.?]$/.test(clean) ? clean : `${clean}.`;
  return `${ended.charAt(0).toUpperCase()}${ended.slice(1)}`;
};
const ORDER =
  /^(always|never|do|don['’]t|be|use|keep|write|end|start|sign|avoid|make|no|please|ask|offer|mention|say|add|tell)\b/i;

/** What a rule in the person's own words does to a message, when we can show it. */
export function readOwnRule(rule: string): {
  avoid?: Avoid;
  thanks?: boolean;
  firstName?: boolean;
  /** A sentence that stands in every message, word for word. */
  line?: string;
} {
  const word =
    /(?:never|do not|don't|no longer|stop)\s+(?:use|say|write|using|saying)\s+(?:the\s+)?(?:words?\s+)?["']?([\p{L}\p{N} -]+?)["']?[.\s]*$/iu.exec(
      rule,
    )?.[1];
  if (word) return { avoid: { word: word.trim().toLowerCase(), instead: "" } };
  const always = /^always (?:write|say|add|include)(?: that)?(?:\s*:\s*|\s+)(.+)$/i.exec(
    rule.trim(),
  )?.[1];
  if (always && !/^(thanks?|thank you)[.\s]*$/i.test(always)) return { line: sentence(always) };
  if (/first name/i.test(rule)) return { firstName: true };
  if (/[.?]$/.test(rule.trim()) && !ORDER.test(rule.trim())) return { line: sentence(rule) };
  if (/thank/i.test(rule)) return { thanks: true };
  return {};
}

export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

type End = Pick<Settings, "signOff" | "name" | "line">;

/** The end of a message: what the rules say about it, on top of the end from Settings. */
export function endWith(rules: WordRules, { signOff, name, line: last }: End): string[] {
  const goodbyes: Record<Tone, string> = {
    "Like me": rules.goodbye || signOff,
    Friendly: "All the best,",
    Direct: "",
    Formal: "Kind regards,",
  };
  const byFirst = rules.own.some((rule) => readOwnRule(rule).firstName);
  const signed = byFirst ? (name.trim().split(" ")[0] ?? name) : name;
  return [goodbyes[rules.tone], signed, last].map((text) => text.trim()).filter(Boolean);
}

export interface RuledLine extends ExampleLine {
  proofId: string;
}

const FOUR = 4;
const HAND_ON = "If somebody else looks after this, please send it on to them.";
const LIKE_IT = "Either way, I like what you are doing.";
const NEW_YEAR = "I hope the new year started well.";
const THANKS = "Thank you for reading.";

const freeLine = (pipeline: PipelineKey) =>
  `I am free on ${firstTimes(pipeline) || "Tuesday at 11:00"}.`;

/** Which lines stay and in which order. */
export function chooseLines(
  body: DraftLine[],
  { short, theirWords }: Pick<WordRules, "short" | "theirWords">,
): DraftLine[] {
  const cut = short && body.length > FOUR ? [...body.slice(0, FOUR - 1), ...body.slice(-1)] : body;
  const [one, two, ...rest] = cut;
  return !theirWords && one && two ? [two, one, ...rest] : cut;
}

interface Ruled {
  greeting: string;
  lines: RuledLine[];
  changed: string[];
}

/**
 * The one place where the writing rules meet a text. The example on How we write and every message
 * that waits go through here, so they can never say two different things.
 * `own` means that the person already chose the lines, so we do not leave out or move any.
 */
export function withRules(
  pipeline: PipelineKey,
  draft: Pick<Draft, "to" | "greeting" | "body">,
  rules: WordRules,
  own = false,
): Ruled {
  const changed: string[] = [];
  const clean = (text: string, proofId = "", fresh = false): RuledLine => {
    const done = avoidWords(speak(text, rules.tone), rules.avoid);
    changed.push(...done.changed);
    return { text: done.text, proofId, fresh: fresh || done.text !== text };
  };
  const lines = (own ? draft.body : chooseLines(draft.body, rules)).map(({ text, proofId }) =>
    clean(text, proofId),
  );
  const has = (text: string) => lines.some((entry) => entry.text === text);
  const beforeLast = (text: string) => {
    const next = clean(text, "", true);
    if (!has(next.text)) lines.splice(-1, 0, next);
  };
  const last = (text: string) => {
    const next = clean(text, "", true);
    if (!has(next.text)) lines.push(next);
  };

  if (!rules.short) beforeLast(HAND_ON);
  if (rules.freeTime && !lines.some((entry) => /\d{1,2}:\d{2}/.test(entry.text)))
    beforeLast(freeLine(pipeline));
  const read = rules.own.map(readOwnRule);
  for (const rule of read) if (rule.line) beforeLast(rule.line);
  if (rules.warm && !/^I hope /.test(lines[0]?.text ?? ""))
    lines.unshift(clean(NEW_YEAR, "", true));
  if (rules.tone === "Friendly") last(LIKE_IT);
  if (read.some((rule) => rule.thanks)) last(THANKS);

  // A line that a rule asks for takes the place of one of ours, so that four stays four.
  while (rules.short && !own && lines.length > FOUR) {
    const spare = lines.findLastIndex(
      (entry, at) => at > 0 && !entry.fresh && !/\?$/.test(entry.text),
    );
    if (spare < 0) break;
    lines.splice(spare, 1);
  }

  const first = draft.to.split(" ")[0] ?? draft.to;
  const greetings: Record<Tone, string> = {
    "Like me": rules.hello
      ? draft.greeting.replace(/^(hi|hello|hey|dear|salam|good morning)\b/i, rules.hello)
      : draft.greeting,
    Friendly: `Hello ${first},`,
    Direct: `${first},`,
    Formal: `Dear ${draft.to},`,
  };
  const team = / team,$/.test(draft.greeting);
  return {
    greeting: team && rules.tone !== "Like me" ? draft.greeting : greetings[rules.tone],
    lines: lines.filter((entry) => entry.text),
    changed: [...new Set(changed)],
  };
}

/** The message, written with these rules, and what the rules changed in it. */
export function writeExample(
  pipeline: PipelineKey,
  draft: Draft,
  rules: WordRules,
  settings: End,
  own = false,
): Example {
  const { greeting, lines, changed } = withRules(pipeline, draft, rules, own);
  const usual = [settings.signOff, settings.name, settings.line].map((text) => text.trim());
  return {
    greeting: line(greeting, greeting !== draft.greeting),
    lines: lines.map(({ text, fresh }) => line(text, fresh)),
    end: endWith(rules, settings).map((text) => line(text, !usual.includes(text))),
    words: lines.reduce((sum, entry) => sum + countWords(entry.text), 0),
    changed,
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
export function learnFrom(email: string, thing = "email"): Lesson[] {
  const rows = email
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);
  const body = rows.filter((row) => !/^(to|from|subject|date|cc):/i.test(row));
  const words = countWords(body.join(" "));
  if (words < 12) return [];
  const lessons: Lesson[] = [
    words <= 60
      ? { id: "short", text: `You write short ${thing}s`, proof: `This one has ${words} words` }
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

/** "Goes out Monday to Thursday, between 08:00 and 17:00." */
export function sendWindow(
  days: boolean[],
  noFriday: boolean,
  from: number,
  until: number,
): string {
  const open = days.map((on, index) => on && !(noFriday && index === 4));
  const hour = (value: number) => `${String(value).padStart(2, "0")}:00`;
  if (!open.some(Boolean)) return "Nothing goes out. Every day is off in your settings.";
  return `Goes out ${onDays(open)}, between ${hour(from)} and ${hour(until)}.`;
}
