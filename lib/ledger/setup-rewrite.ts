import type { Letter } from "./setup-run";
import type { LetterLine } from "./setup-letters";

export type Rewrite =
  | { kind: "tone"; tone: Letter["tone"] }
  | { kind: "add"; line: string }
  | { kind: "remove"; lines: string[] }
  | { kind: "subject"; subject: string }
  | { kind: "unknown"; why: string };

const sentence = (text: string) => {
  const clean = text.trim().replace(/[.\s]+$/, "");
  return `${clean.charAt(0).toUpperCase()}${clean.slice(1)}${/\?$/.test(clean) ? "" : "."}`;
};

const HOW =
  "Start with “say that” to add a line or “leave out” to drop one. You can also press Edit and change it by hand.";

/** Reads a typed or spoken wish about the message and turns it into one clear change. */
export function readWish(wish: string, lines: LetterLine[]): Rewrite {
  const text = wish.trim().replace(/^please\s+/i, "");
  if (!text) return { kind: "unknown", why: "Type or say what to change first." };
  const subject = /^(?:change |set |make )?(?:the )?subject(?: line)?(?: to|:)?\s+(.+)/i.exec(
    text,
  )?.[1];
  if (subject) return { kind: "subject", subject: sentence(subject).replace(/\.$/, "") };
  const drop =
    /^(?:remove|delete|leave out|take out|drop)\s+(?:the (?:line|part) (?:about|with)\s+)?(.+)/i.exec(
      text,
    )?.[1];
  if (drop) {
    const words =
      drop
        .toLowerCase()
        .match(/[a-z0-9]{3,}/g)
        ?.filter((word) => !["the", "line", "about", "part"].includes(word)) ?? [];
    const hits = lines.filter(
      (entry) => words.length > 0 && words.every((word) => entry.text.toLowerCase().includes(word)),
    );
    return hits.length && hits.length < lines.length
      ? { kind: "remove", lines: hits.map((entry) => entry.text) }
      : { kind: "unknown", why: `No line talks about “${drop}”.` };
  }
  const add =
    /^(?:say|add|mention|tell (?:them|him|her))(?: that| a line that says)?[:,]?\s+(.+)/i.exec(
      text,
    )?.[1];
  if (add) return { kind: "add", line: sentence(add) };
  if (/\b(short|shorter|cut|brief)\b/i.test(text)) return { kind: "tone", tone: "Shorter" };
  if (/\b(warm|warmer|friendly|friendlier|kinder|like me)\b/i.test(text))
    return { kind: "tone", tone: "Warmer" };
  if (/\b(as written|original|start over)\b/i.test(text)) return { kind: "tone", tone: "" };
  if (/^(i|we|my|our|you|your)\b/i.test(text)) return { kind: "add", line: sentence(text) };
  return { kind: "unknown", why: HOW };
}
