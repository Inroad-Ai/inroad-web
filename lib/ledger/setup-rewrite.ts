import { askLine, toYou } from "./setup-ask-line";
import type { LetterLine } from "./setup-letters";
import type { Letter } from "./setup-run";

export type Rewrite =
  | { kind: "tone"; tone: Letter["tone"] }
  | { kind: "add"; line: string }
  | { kind: "remove"; lines: string[] }
  | { kind: "subject"; subject: string }
  | { kind: "unknown"; why: string };

const sentence = (text: string) => {
  const clean = text
    .trim()
    .replace(/^[“"]|[”"]$/g, "")
    .replace(/[.\s]+$/, "");
  return `${clean.charAt(0).toUpperCase()}${clean.slice(1)}${/\?$/.test(clean) ? "" : "."}`;
};
const unknown = (why: string): Rewrite => ({ kind: "unknown", why });

const HOW =
  "We did not understand that, so nothing changed. Try “make it shorter”, “ask for a call on Thursday” or “say that I am free on Friday”.";

const SHORT =
  /\b(short|shorter|shorten|brief|briefer|concise|trim|too long|fewer words|less words)\b|\bcut (it|this|down)\b/i;
const WARM =
  /\b(warm|warmer|friendly|friendlier|kinder|nicer|softer|casual|like me|less (?:formal|stiff|cold)|more (?:personal|human|relaxed|polite))\b/i;
const FIRST = /\b(as written|as it was|original|start over|go back|your words)\b/i;
const CANNOT = /\b(formal|professional|funny|funnier|longer|bolder|stronger|serious|exciting)\b/i;

const LITTLE = new Set(
  "the line lines about part that says say where with which sentence and any all from this".split(
    " ",
  ),
);

function dropped(what: string, lines: LetterLine[]): Rewrite {
  const texts = lines.map((entry) => entry.text);
  const place = /\b(first|last)\b/i.exec(what)?.[1]?.toLowerCase();
  const words = (what.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter(
    (word) => !LITTLE.has(word),
  );
  const hits =
    place && /\b(line|sentence|part)\b/i.test(what)
      ? texts.slice(place === "first" ? 0 : -1).slice(0, 1)
      : words.join() === "question"
        ? texts.filter((text) => text.endsWith("?"))
        : texts.filter(
            (text) => words.length > 0 && words.every((word) => text.toLowerCase().includes(word)),
          );
  if (!hits.length) return unknown(`No line talks about “${what}”, so nothing changed.`);
  return hits.length < texts.length
    ? { kind: "remove", lines: hits }
    : unknown("That would take out every line, so nothing changed.");
}

/** A whole sentence stays as it is. A thing on its own gets a sentence around it. */
function mentioned(what: string, that: boolean): string {
  const clause =
    that ||
    /^(i|we|you|they|it|there|this)\b/i.test(what) ||
    /\b(is|are|was|were|has|have|will|can|help|helps|use|uses)\b/i.test(what);
  return clause
    ? sentence(what)
    : `I also wanted to mention ${toYou(what).replace(/[.\s]+$/, "")}.`;
}

/** Reads a typed or spoken wish about the message and turns it into one clear change. */
export function readWish(wish: string, lines: LetterLine[]): Rewrite {
  const text = wish
    .trim()
    .replace(/^(?:please|can you|could you|and|also)\s+/i, "")
    .replace(/\s+please[.?]?$/i, "");
  if (!text) return unknown("Type or say what to change first.");
  const subject = /^(?:change |set |make )?(?:the )?subject(?: line)?(?: to|:)?\s+(.+)/i.exec(
    text,
  )?.[1];
  if (subject) return { kind: "subject", subject: sentence(subject).replace(/\.$/, "") };
  const drop =
    /^(?:remove|delete|leave out|take out|drop|cut out|cut(?= the)|do not mention|don[’']t mention)\s+(?:the (?:line|part) (?:about|with)\s+)?(.+)/i.exec(
      text,
    )?.[1];
  if (drop) return dropped(drop, lines);
  const says =
    /^(?:say|add|mention|tell|include|write|bring up|talk about)\b(?! it\b| this\b)/i.test(text);
  if (!says) {
    if (SHORT.test(text) && !/\b(call|chat|meeting|talk)\b/i.test(text))
      return { kind: "tone", tone: "Shorter" };
    if (WARM.test(text)) return { kind: "tone", tone: "Warmer" };
    if (FIRST.test(text)) return { kind: "tone", tone: "" };
  }
  const ask = askLine(text);
  if (ask) return { kind: "add", line: ask };
  const cannot = says ? undefined : CANNOT.exec(text)?.[1];
  if (cannot)
    return unknown(
      `We cannot make it ${/er$/.test(cannot) ? "" : "more "}${cannot.toLowerCase()} for you yet, so nothing changed. You can press Edit and write it your way.`,
    );
  if (/^(?:say |add )?(?:thanks|thank (?:them|you|him|her))\b/i.test(text))
    return { kind: "add", line: "Thank you for your time." };
  const line =
    /^(?:say|write|add a (?:line|sentence) (?:that says|saying))(?: that)?[:,]?\s+(.+)/i.exec(
      text,
    )?.[1];
  if (line) return { kind: "add", line: sentence(line) };
  const told = /^tell (?:them|him|her)(?: that| about)?[:,]?\s+(.+)/i.exec(text)?.[1];
  if (told) return { kind: "add", line: mentioned(toYou(told), false) };
  const [, that = "", what = ""] =
    /^(?:add|mention|include|bring up|talk about)(?: (?:a (?:line|sentence)|something) (?:about|on))?( that)?[:,]?\s+(.+)/i.exec(
      text,
    ) ?? [];
  if (what) return { kind: "add", line: mentioned(what, Boolean(that)) };
  if (/^(?:change|replace|swap)\b/i.test(text))
    return unknown("Nothing changed. To swap single words, press Edit and type over them.");
  const complaint = /^(?:i|we)\s+(?:do not|don[’']t|dont|hate|dislike|want|need|think|would)\b/i;
  if (/^(i|we|my|our|you|your)\b/i.test(text) && !complaint.test(text))
    return { kind: "add", line: sentence(text) };
  return unknown(HOW);
}

/** Where one wish ends and the next begins. */
export const NEXT_WISH =
  /\s*(?:,|;|\.|\band\b|\bthen\b)+\s*(?=(?:make|ask|say|add|mention|remove|leave out|take out|drop|shorten|tell|thank)\b)/i;

/** One wish can hold two, such as “make it shorter and ask for a call”. */
export function readWishes(wish: string, lines: LetterLine[]): Rewrite[] {
  const parts = wish.split(NEXT_WISH).filter((part) => part.trim());
  const found = parts.map((part) => readWish(part, lines));
  const clear = found.every((entry) => entry.kind !== "unknown");
  return parts.length > 1 && (clear || found[0]?.kind !== "add") ? found : [readWish(wish, lines)];
}
