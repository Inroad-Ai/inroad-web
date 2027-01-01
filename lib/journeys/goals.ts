import { JOURNEYS } from "@/lib/journeys/suggest";
import type { Goal } from "@/lib/workspace/types";

export const MAX_ACTIVE_GOALS = 3;
export const MIN_GOAL_LENGTH = 10;
export const MAX_GOAL_LENGTH = 160;

/** Words that carry no meaning for comparing two goals. */
const FILLER = new Set(["a", "an", "the", "my", "i", "want", "to", "find", "get", "for", "in"]);

/** The meaningful words of a goal: lowercase, no punctuation, no plural "s", no filler. */
export function goalWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !FILLER.has(w))
    .map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));
}

/** Shared words divided by all words used by either goal, from 0 to 1. */
export function overlap(a: string[], b: string[]): number {
  const left = new Set(a);
  const right = new Set(b);
  const union = new Set([...left, ...right]);
  if (union.size === 0) return 0;
  let shared = 0;
  left.forEach((w) => {
    if (right.has(w)) shared += 1;
  });
  return shared / union.size;
}

export const statusOf = (g: Goal): "active" | "paused" | "done" =>
  g.done ? "done" : g.paused ? "paused" : "active";

export const activeGoals = (goals: Goal[]) => goals.filter((g) => statusOf(g) === "active");

export type GoalCheck =
  /** `goalId` is there once a goal was made. */
  | { ok: true; goalId?: string }
  | { ok: false; reason: "short" | "long" | "limit" | "failed"; message: string }
  /** The same goal, which cannot be added again. */
  | { ok: false; reason: "duplicate"; message: string; existing: Goal }
  /** A close match. The person may still add it. */
  | { ok: false; reason: "similar"; message: string; existing: Goal; canOverride: true };

const SIMILAR_AT = 0.6;

/** Whether a new goal may be added. `ignoreId` skips the goal being edited. */
export function checkGoal(text: string, goals: Goal[], ignoreId?: string): GoalCheck {
  const trimmed = text.trim();
  if (trimmed.length < MIN_GOAL_LENGTH) {
    return {
      ok: false,
      reason: "short",
      message: "Write a little more, so we can find the right pipeline.",
    };
  }
  if (trimmed.length > MAX_GOAL_LENGTH) {
    return { ok: false, reason: "long", message: `Keep it under ${MAX_GOAL_LENGTH} characters.` };
  }
  const words = goalWords(trimmed);
  const others = goals.filter((g) => g.id !== ignoreId);

  const same = others.find((g) => {
    const theirs = goalWords(g.text);
    return theirs.length === words.length && overlap(theirs, words) === 1;
  });
  if (same) {
    return {
      ok: false,
      reason: "duplicate",
      message: "You already have this pipeline.",
      existing: same,
    };
  }
  const close = others.find((g) => overlap(goalWords(g.text), words) >= SIMILAR_AT);
  if (close) {
    return {
      ok: false,
      reason: "similar",
      message: `This looks like "${close.text}".`,
      existing: close,
      canOverride: true,
    };
  }
  return { ok: true };
}

const ASKING =
  /^(?:i\s+(?:really\s+)?(?:want|would like|need|hope|wish)\s+to\s+)?(?:meet|find|connect with|talk to|speak with|get introduced to)\s+/i;

/** "I want to meet climate founders" is a wish; the people searched for are "climate founders". */
function whoFrom(sentence: string): string {
  const who = sentence.replace(ASKING, "").trim();
  return who ? who.charAt(0).toUpperCase() + who.slice(1) : sentence;
}

/** The name a new goal gets: Meet people goals are named for who is met, like the ones made in setup. */
export function starterTitle(journey: string, text: string): string {
  const words = text.trim();
  return journey === "meet_people" ? `Meet ${whoFrom(words)}`.slice(0, 120) : words.slice(0, 120);
}

/** What the recommender read from the sentence: the name of a new path, who, where, an industry. */
export interface StarterDetails {
  kind?: string;
  who?: string;
  where?: string;
  industry?: string;
}

/** What each journey needs to exist, taken from the sentence the person wrote: Meet people needs
 * who to meet, Explore an industry. The recommender's reading wins over the raw sentence. The
 * others start from the profile and need nothing here. */
export function starterIntent(
  journey: string,
  text: string,
  details: StarterDetails = {},
): Record<string, unknown> {
  const words = text.trim();
  if (journey === "meet_people") {
    const who = (details.who?.trim() || whoFrom(words)).slice(0, 200);
    const where = details.where?.trim().slice(0, 60);
    return where ? { who, where: [where] } : { who };
  }
  if (journey === "explore") return { industry: (details.industry?.trim() || words).slice(0, 120) };
  if (journey === "general") {
    const named = (details.kind ?? "").trim().slice(0, 60);
    return named ? { what: words.slice(0, 300), kind: named } : { what: words.slice(0, 300) };
  }
  return {};
}

/** Whether another goal may be active, for adding, resuming or reopening. */
export function hasRoom(goals: Goal[]): boolean {
  return activeGoals(goals).length < MAX_ACTIVE_GOALS;
}

export const LIMIT_MESSAGE = `You have ${MAX_ACTIVE_GOALS} active pipelines. Pause or finish one to add another.`;

/** Goal ids with one moved from `from` to `to`, most important first. A move
 * off either end changes nothing. */
export function moveGoal(ids: string[], from: number, to: number): string[] {
  if (from === to || to < 0 || to >= ids.length || from < 0 || from >= ids.length) return ids;
  const next = [...ids];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** The order after a goal moves one place up (-1) or down (1) among the active ones. Paused and
 * finished goals in between are passed over, since the sidebar does not show them in that order.
 * Null when it is already at that end. */
export function moveActive(goals: Goal[], id: string, by: -1 | 1): string[] | null {
  const active = activeGoals(goals);
  const at = active.findIndex((goal) => goal.id === id);
  const neighbour = at < 0 ? undefined : active[at + by];
  if (!neighbour) return null;
  const ids = goals.map((goal) => goal.id);
  return moveGoal(ids, ids.indexOf(id), ids.indexOf(neighbour.id));
}

/** The goals in the order of `ids`. Any that `ids` leaves out follow in the order they had. */
export function inOrder(goals: Goal[], ids: string[]): Goal[] {
  const place = new Map(ids.map((id, at) => [id, at]));
  const at = (goal: Goal) => place.get(goal.id) ?? ids.length;
  return [...goals].sort((a, b) => at(a) - at(b));
}

/** The order once `next` stands in for `old`, which follows it. */
export function inPlaceOf(ids: string[], old: string, next: string): string[] {
  return ids.filter((id) => id !== next).flatMap((id) => (id === old ? [next, old] : [id]));
}

/** The name of a goal's path: for a goal on a new path, the name the recommender gave it
 * ("Freelance clients"), never the catch-all "Something else". */
export function pathName(goal: Pick<Goal, "journey" | "intent">): string {
  const kind = goal.journey === "general" ? goal.intent?.kind : undefined;
  return typeof kind === "string" && kind.trim() ? kind.trim() : JOURNEYS[goal.journey].name;
}
