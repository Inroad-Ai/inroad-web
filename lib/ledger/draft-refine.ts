import { readWish, readWishes } from "./setup-rewrite";
import type { Rewrite } from "./setup-rewrite";
import type { Draft, DraftLine } from "./types";

export const TONES = ["As written", "Shorter", "Warmer"] as const;
export type DraftTone = (typeof TONES)[number];

/** What the person asked for, kept apart from the text so each part can be taken back. */
export interface Wishes {
  tone: DraftTone;
  added: string[];
  removed: string[];
}
export const NO_WISHES: Wishes = { tone: "As written", added: [], removed: [] };

const WARM = "I hope the week is going well.";
const SMALL_WORD = 3;
const ENOUGH = 0.5;
const SHORT = 3;

/** The text with the wishes in it. New lines go before the closing question. */
export function applyWishes(base: Draft, { tone, added, removed }: Wishes): DraftLine[] {
  const source = tone === "Shorter" && base.short.length ? base.short : base.body;
  const warm: DraftLine[] = tone === "Warmer" ? [{ text: WARM, proofId: "" }] : [];
  const kept = [...warm, ...source].filter((line) => !removed.includes(line.text));
  const extra = added.map((text) => ({ text, proofId: "" }));
  return [...kept.slice(0, -1), ...extra, ...kept.slice(-1)];
}

export type WishAnswer =
  { ok: true; wishes: Wishes; subject?: string; said: string } | { ok: false; why: string };

/** One wish after another, each on top of the one before. */
function fold(found: Rewrite[], start: Wishes, body: DraftLine[]) {
  const said: string[] = [];
  const missed: string[] = [];
  let wishes = start;
  let subject: string | undefined;
  let toned = false;
  for (const asked of found) {
    if (asked.kind === "tone" && !toned) {
      toned = true;
      wishes = { ...wishes, tone: asked.tone || "As written" };
      said.push(`It is ${asked.tone ? asked.tone.toLowerCase() : "as we wrote it"} now.`);
    } else if (asked.kind === "add") {
      if ([...body.map((line) => line.text), ...wishes.added].includes(asked.line)) {
        missed.push("That line is in the text already.");
      } else {
        wishes = { ...wishes, added: [...wishes.added, asked.line] };
        said.push("Added one line.");
      }
    } else if (asked.kind === "remove") {
      const { lines } = asked;
      wishes = {
        ...wishes,
        added: wishes.added.filter((line) => !lines.includes(line)),
        removed: [...wishes.removed, ...lines],
      };
      said.push(lines.length === 1 ? "Took one line out." : `Took ${lines.length} lines out.`);
    } else if (asked.kind === "subject") {
      subject = asked.subject;
      said.push("The subject is new.");
    } else if (asked.kind === "unknown") {
      missed.push(
        found.length > 1
          ? "One part of it we did not understand, so that part is not done."
          : asked.why,
      );
    }
  }
  return { wishes, subject, said, missed };
}

/** "shorter and bolder" reads as one wish. The words after the first one must not get lost. */
function leftOver(text: string, found: Rewrite[], body: DraftLine[]): string[] {
  const [first] = found;
  if (found.length !== 1 || first?.kind !== "tone") return [];
  return text
    .split(/\s*(?:[,;.]|\band\b|\bbut\b|\bthen\b)\s*/i)
    .slice(1)
    .filter((part) => {
      const read = part && readWish(part, body);
      return read && !(read.kind === "tone" && read.tone === first.tone);
    });
}

/** Reads what the person typed or said. Every part is done, or we say which one is not. */
export function readRefine(text: string, wishes: Wishes, body: DraftLine[]): WishAnswer {
  const found = readWishes(text, body);
  const read = fold(found, wishes, body);
  if (!read.said.length) return { ok: false, why: read.missed[0] ?? "Nothing changed." };
  const rest = leftOver(text, found, body).map((part) => `Not done: “${part}”.`);
  return {
    ok: true,
    wishes: read.wishes,
    subject: read.subject,
    said: [...read.said, ...read.missed, ...rest].join(" "),
  };
}

const wordsOf = (text: string) =>
  new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > SMALL_WORD),
  );

/** A line keeps its proof while at least half of its words are still there. */
function proofFor(text: string, before: DraftLine[]): string {
  const now = wordsOf(text);
  const scores = before
    .filter((line) => line.proofId)
    .map((line) => {
      const words = [...wordsOf(line.text)];
      const same = words.filter((word) => now.has(word)).length;
      return { id: line.proofId, score: words.length ? same / words.length : 0 };
    })
    .sort((a, b) => b.score - a.score);
  const top = scores[0];
  return top && top.score >= ENOUGH ? top.id : "";
}

const paragraphs = (text: string) =>
  text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

export const editText = (draft: Draft) =>
  [draft.greeting, ...draft.body.map((line) => line.text)].join("\n\n");

export const fullText = (draft: Draft, signature: string) => `${editText(draft)}\n\n${signature}`;

/** The draft after somebody typed in it. An empty text changes nothing. */
export function readEdit(draft: Draft, text: string, subject: string): Draft {
  const parts = paragraphs(text);
  if (!parts.length) return draft;
  const [first = "", ...rest] = parts;
  const greeted = /^(hi|hello|dear|good|hey)\b/i.test(first) && rest.length > 0;
  const lines = greeted ? rest : parts;
  const body = lines.map((line) => ({ text: line, proofId: proofFor(line, draft.body) }));
  const short = body.length <= SHORT ? body : [...body.slice(0, SHORT - 1), ...body.slice(-1)];
  return {
    ...draft,
    subject: subject.trim() || draft.subject,
    greeting: greeted ? first : "",
    body,
    short,
  };
}
