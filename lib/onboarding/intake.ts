import type { UnderstandResult, UnderstandRow } from "@/lib/api-client/pending-paths";

import type { IntakeTurn, PrefillRowBasis } from "./types";

export type Basis = PrefillRowBasis;

/** How a finished conversation ended: sure, a best read, or a few paths to pick from. */
export interface IntakeEnding {
  outcome: "confident" | "assumed" | "options";
  journey: IntakeTurn["journey"];
  label: string;
  reason: string;
  details: { who?: string; where?: string; industry?: string; roles?: string[] };
  options: { journey: string; label: string; reason: string }[];
}

export interface IntakeQuestion {
  asks: string;
  text: string;
  choices: string[];
}

export type IntakeView =
  | { kind: "fallback" }
  | { kind: "question"; question: IntakeQuestion }
  | { kind: "ending"; ending: IntakeEnding };

const BASIS_LABELS: Record<Basis, string> = {
  told: "You told us",
  verified: "Confirmed",
  likely: "Likely right",
  guess: "A guess",
};

export const basisLabel = (basis: Basis): string => BASIS_LABELS[basis];

const PLACEHOLDERS: Record<string, string> = {
  situation: "For example: a final-year design student, or a backend engineer at a startup",
  goal: "For example: my first internship, or customers for my product",
  field: "For example: design, healthcare, finance, or software",
  place: "For example: remote only, near Karachi, or happy to relocate to Europe",
};

const OPENING_PLACEHOLDER = "Who you are and what you want, in a sentence or two";

export function placeholderFor(asks: string | null): string {
  return (asks && PLACEHOLDERS[asks]) || OPENING_PLACEHOLDER;
}

export const MAX_ANSWER = 1200;
export const MAX_ABOUT = 4000;
export const MAX_GOAL = 2000;
/** The goal becomes the goal's title, which the API keeps short. */
const MAX_TITLE = 120;

type Nullable<T> = { [K in keyof T]?: T[K] | null };

const present = (value: string | null | undefined) => (value && value.trim() ? value : undefined);

function detailsOf(
  details: Nullable<IntakeEnding["details"]> | undefined,
): IntakeEnding["details"] {
  const roles = details?.roles?.filter((role) => role.trim());
  return {
    ...(present(details?.who) ? { who: present(details?.who) } : {}),
    ...(present(details?.where) ? { where: present(details?.where) } : {}),
    ...(present(details?.industry) ? { industry: present(details?.industry) } : {}),
    ...(roles?.length ? { roles } : {}),
  };
}

export function endingOf(source: {
  outcome?: IntakeEnding["outcome"] | null;
  journey?: IntakeEnding["journey"];
  label?: string;
  reason?: string;
  details?: Nullable<IntakeEnding["details"]>;
  options?: IntakeEnding["options"];
}): IntakeEnding | null {
  if (!source.outcome) return null;
  return {
    outcome: source.outcome,
    journey: source.journey ?? null,
    label: source.label ?? "",
    reason: source.reason ?? "",
    details: detailsOf(source.details),
    options: source.options ?? [],
  };
}

/** What to show after a turn. A finished turn without an ending is treated as a fallback,
 * so nobody is left on a screen with nothing to do. */
export function viewOf(turn: IntakeTurn): IntakeView {
  if (turn.fallback) return { kind: "fallback" };
  if (turn.done) {
    const ending = endingOf(turn);
    return ending ? { kind: "ending", ending } : { kind: "fallback" };
  }
  if (turn.question?.text.trim()) {
    return {
      kind: "question",
      question: {
        asks: turn.question.asks,
        text: turn.question.text,
        choices: turn.question.choices ?? [],
      },
    };
  }
  return { kind: "fallback" };
}

function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const space = head.lastIndexOf(" ");
  return (space > max * 0.6 ? head.slice(0, space) : head).trim();
}

type CardSlots = Record<string, { value: string; basis: Basis }>;

/** The conversation so far: what is pending or how it ended, the card, and every answer. */
export interface IntakeTalk {
  question: IntakeQuestion | null;
  ending: IntakeEnding | null;
  slots: CardSlots;
  answers: string[];
}

export const NO_TALK: IntakeTalk = { question: null, ending: null, slots: {}, answers: [] };

export function talkFromDraft(draft: {
  intake?: { slots?: CardSlots } | null;
  intake_question?: { asks: string; text: string; choices?: string[] } | null;
  intake_result?: Parameters<typeof endingOf>[0] | null;
  intake_answers?: string[];
}): IntakeTalk {
  const question = draft.intake_question;
  return {
    question: question
      ? { asks: question.asks, text: question.text, choices: question.choices ?? [] }
      : null,
    ending: draft.intake_result ? endingOf(draft.intake_result) : null,
    slots: draft.intake?.slots ?? {},
    answers: draft.intake_answers ?? [],
  };
}

/** The conversation after one more turn. `restart` means the person rewrote what they said. */
export function talkAfter(
  talk: IntakeTalk,
  said: string,
  turn: IntakeTurn,
  view: Exclude<IntakeView, { kind: "fallback" }>,
  restart: boolean,
): IntakeTalk {
  return {
    question: view.kind === "question" ? view.question : null,
    ending: view.kind === "ending" ? view.ending : null,
    slots: turn.card?.slots ?? (restart ? {} : talk.slots),
    answers: restart ? [said] : [...talk.answers, said],
  };
}

/** The two texts the rest of onboarding reads: what the person wrote, in their own
 * words, and what they want in a short line. With no answers kept, the card's values
 * stand in. */
export function textFromConversation(
  answers: string[],
  slots: Record<string, { value: string }> | undefined,
): { about: string; goal: string } {
  const written = answers.map((a) => a.trim()).filter(Boolean);
  const known = slots ?? {};
  const fromCard = ["situation", "field", "place", "constraints"]
    .map((name) => known[name]?.value.trim())
    .filter((value): value is string => Boolean(value));
  const about = cut((written.length ? written : fromCard).join("\n"), MAX_ABOUT);
  const goalSlot = known.goal?.value.trim() ?? "";
  const goal = cut(goalSlot || (written.length ? "" : about), Math.min(MAX_GOAL, MAX_TITLE));
  return { about, goal };
}

/** The recommendation shape the path screen already understands. */
export type PathRecommendation = {
  status: "ready";
  journey: NonNullable<IntakeEnding["journey"]>;
  reason: string;
  label?: string;
  details?: IntakeEnding["details"];
};

export function recommendationOf(ending: IntakeEnding): PathRecommendation | null {
  if (ending.outcome === "options" || !ending.journey) return null;
  return {
    status: "ready",
    journey: ending.journey,
    reason: ending.reason,
    label: ending.label || undefined,
    details: ending.details,
  };
}

export const ROW_LABELS: Record<string, string> = {
  company: "Company",
  role: "Role",
  location: "Location",
  linkedin: "LinkedIn",
  github: "GitHub",
  website: "Website",
  youtube: "YouTube",
  x: "X",
  threads: "Threads",
};

export interface FoundFact {
  label: string;
  value: string;
  basis: Basis;
}

/** What the lookup found, as lines to show. Rows with no value are left out. */
export function foundFacts(
  rows: { key: string; value: string | null; basis?: Basis }[],
): FoundFact[] {
  return rows
    .filter((row) => row.value && row.value.trim())
    .map((row) => ({
      label: ROW_LABELS[row.key] ?? row.key,
      value: (row.value ?? "").trim(),
      basis: row.basis ?? "guess",
    }));
}

const CARD_ROWS: { slot: string; label: string; group: "about" | "goal" }[] = [
  { slot: "situation", label: "What you do", group: "about" },
  { slot: "field", label: "Field", group: "about" },
  { slot: "place", label: "Where", group: "about" },
  { slot: "goal", label: "Looking for", group: "goal" },
  { slot: "constraints", label: "Also", group: "goal" },
];

/** Lower case words only, so "AI" matches the word "AI" and not the middle of "Chairman". */
const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}+#]+/u)
    .filter(Boolean)
    .join(" ");

/** What the conversation learned goes first, in the person's own terms. The reader's own
 * rows follow, except where the card already says the same thing. */
export function understandingWithCard(
  result: UnderstandResult,
  slots: CardSlots | undefined,
): UnderstandResult {
  if (!slots) return result;
  const fromCard = (group: "about" | "goal"): UnderstandRow[] =>
    CARD_ROWS.filter((row) => row.group === group && slots[row.slot]?.value.trim()).map((row) => ({
      label: row.label,
      value: slots[row.slot]!.value.trim(),
      source: slots[row.slot]!.basis === "guess" ? ("inferred" as const) : ("told" as const),
    }));
  const covered = new Set<string>();
  if (slots.place?.value.trim()) covered.add("Location");
  if (slots.goal?.value.trim()) covered.add("Looking for");
  if (slots.situation?.value.trim()) covered.add("Role");
  const said = Object.values(slots).map((slot) => words(slot.value));
  const within = (part: string, whole: string) => ` ${whole} `.includes(` ${part} `);
  const repeats = (value: string) => {
    const v = words(value);
    return said.some((s) => s === v || (v.length > 3 && (within(v, s) || within(s, v))));
  };
  const rest = (rows: UnderstandRow[]) =>
    rows.filter((row) => !covered.has(row.label) && !repeats(row.value));
  return {
    ...result,
    about: [...fromCard("about"), ...rest(result.about)],
    goal: [...fromCard("goal"), ...rest(result.goal)],
  };
}
