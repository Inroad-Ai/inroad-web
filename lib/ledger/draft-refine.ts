import { readWish } from "./setup-rewrite";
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

/** Reads what the person typed or said and turns it into one change. */
export function readRefine(text: string, wishes: Wishes, body: DraftLine[]): WishAnswer {
  const asked = readWish(text, body);
  switch (asked.kind) {
    case "tone":
      return {
        ok: true,
        wishes: { ...wishes, tone: asked.tone || "As written" },
        said: `It is ${asked.tone ? asked.tone.toLowerCase() : "as we wrote it"} now.`,
      };
    case "add":
      if (body.some((line) => line.text === asked.line))
        return { ok: false, why: "That line is in the text already." };
      return {
        ok: true,
        wishes: { ...wishes, added: [...wishes.added, asked.line] },
        said: "Added one line.",
      };
    case "remove":
      return {
        ok: true,
        wishes: {
          ...wishes,
          added: wishes.added.filter((line) => !asked.lines.includes(line)),
          removed: [...wishes.removed, ...asked.lines],
        },
        said:
          asked.lines.length === 1 ? "Took one line out." : `Took ${asked.lines.length} lines out.`,
      };
    case "subject":
      return { ok: true, wishes, subject: asked.subject, said: "The subject is new." };
    default:
      return { ok: false, why: asked.why };
  }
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
