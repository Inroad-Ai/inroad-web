/** Meet people: the intent it saves, and the places it starts with. */

import { placeFromText, type Place } from "./places";

export const MEET_KEYS = ["who", "why", "where", "where_text"];

const text = (intent: Record<string, unknown>, key: string) =>
  typeof intent[key] === "string" ? (intent[key] as string) : "";

export const intentText = text;

/** The places saved before, or the one the recommendation read. */
export function startingPlaces(intent: Record<string, unknown>): Place[] {
  const saved = Array.isArray(intent.where)
    ? intent.where.filter((w): w is string => typeof w === "string")
    : text(intent, "where_text")
      ? [text(intent, "where_text")]
      : [];
  return saved.flatMap((name) => {
    const place = placeFromText(name);
    return place ? [place] : [];
  });
}

/** Who, and why and where only when given. */
export function meetIntent(who: string, why: string, places: Place[]) {
  return {
    who: who.trim(),
    ...(why.trim() ? { why: why.trim() } : {}),
    ...(places.length ? { where: places.map((p) => p.name) } : {}),
  };
}

/** The intent with some keys replaced: keys left out of `next` are removed. */
export function replaceKeys(
  intent: Record<string, unknown>,
  keys: readonly string[],
  next: Record<string, unknown>,
): Record<string, unknown> {
  const kept = Object.fromEntries(Object.entries(intent).filter(([key]) => !keys.includes(key)));
  return { ...kept, ...next };
}
