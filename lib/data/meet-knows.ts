/** Reads and answers for "What Inroad knows". */

import { requireAccessToken } from "@/lib/auth-native/browser";
import {
  answerGuess,
  changeMessage,
  fetchKnows,
  forgetFact,
  type KnownItem,
  type MessageChange,
} from "@/lib/api-client/meet-knows-pending";
import { safeHref } from "@/lib/safe-href";

import { invalidate, useLive } from "./use-live";

export function useKnows(goalId: string) {
  return useLive((token, signal) => fetchKnows(goalId, token, signal), `meet-knows:${goalId}`);
}

export async function saveGuess(goalId: string, id: string, answer: "true" | "wrong") {
  await answerGuess(goalId, id, answer, await requireAccessToken());
  invalidate("meet-knows");
}

export async function forget(goalId: string, id: string) {
  await forgetFact(goalId, id, await requireAccessToken());
  invalidate("meet-knows");
}

export async function proposeMessage(goalId: string, personId: string, change: MessageChange) {
  return changeMessage(goalId, personId, change, await requireAccessToken());
}

const SECTIONS: [RegExp, string][] = [
  [/resume|cv|document/i, "profile-resume"],
  [/project/i, "profile-projects"],
  [/search|role|location|place|region/i, "profile-search"],
  [/language/i, "profile-languages"],
  [/education|school/i, "profile-education"],
  [/certificate|achievement/i, "profile-certificates"],
  [/experience|work|job/i, "profile-experience"],
  [/website|linkedin|github|portfolio/i, "profile-online"],
];

/** The full form, opened at the part that holds this item. */
export function editHref(item: Pick<KnownItem, "id" | "from">): string {
  const hint = `${item.id} ${item.from ?? ""}`;
  const section = SECTIONS.find(([pattern]) => pattern.test(hint))?.[1] ?? "profile-story";
  return `/profile?edit=all#${section}`;
}

export const fromOf = (item: KnownItem): string => item.from ?? item.source ?? "";

/** Where "See the page" or "See the document" goes, or nothing to show. */
export function proofLink(
  item: KnownItem,
): { label: string; href: string; external: boolean } | null {
  const href = safeHref(item.link);
  if (href) return { label: "See the page", href, external: true };
  if (/resume|cv|document/i.test(fromOf(item))) {
    return { label: "See the document", href: "/profile?edit=all#profile-resume", external: false };
  }
  return null;
}
