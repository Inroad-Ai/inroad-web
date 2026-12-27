/** Your introduction: the actions beyond writing and saving, and the small
 * sums on the page. */

import {
  changeIntroduction,
  isSetAside,
  saveAskAndGive,
} from "@/lib/api-client/meet-introduction-pending";
import type { IntroLength, MeetPerson } from "@/lib/api-client/meet-people";
import { requireAccessToken } from "@/lib/auth-native/browser";

import { isNotRelevant } from "./meet-people-view";
import { invalidate } from "./use-live";

export async function changeMyIntroduction(
  goalId: string,
  length: IntroLength,
  wish: string,
): Promise<string> {
  return changeIntroduction(goalId, length, wish, await requireAccessToken());
}

export async function saveMyAskAndGive(
  goalId: string,
  values: { you_ask?: string; you_give?: string },
): Promise<void> {
  await saveAskAndGive(goalId, values, await requireAccessToken());
  invalidate(`meet-people:${goalId}:introduction`);
}

const WORDS_A_SECOND = 2.5;

export function secondsToSay(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return words ? Math.max(1, Math.round(words / WORDS_A_SECOND)) : 0;
}

export const clockTime = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Fewer messages than this say nothing about what worked. */
const ENOUGH_SENT = 3;

/** A true count from her own conversations, or nothing yet. */
export function whatWorked(people: MeetPerson[]): string | null {
  const written = people.filter((p) => p.stage === "contacted" || p.stage === "replied");
  if (written.length < ENOUGH_SENT) return null;
  const answered = written.filter((p) => p.stage === "replied").length;
  return `${answered} of ${written.length} people you wrote to answered.`;
}

/** The best ranked person she could still write to, to show her line to. */
export function bestToShow(people: MeetPerson[]): MeetPerson | null {
  const open = people.filter((p) => !isNotRelevant(p) && !isSetAside(p));
  open.sort((a, b) => (b.rank ?? -1) - (a.rank ?? -1) || (b.fit ?? -1) - (a.fit ?? -1));
  return open[0] ?? null;
}
