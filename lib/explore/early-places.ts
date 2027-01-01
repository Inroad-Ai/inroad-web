import type { EarlyCompany } from "@/lib/data/explore-preview";

/** The company cards on screen while an industry is researched. */
export interface EarlyPlaces {
  cards: EarlyCompany[];
  /** Every company that had a place, so none comes back. */
  seen: string[];
  /** The place that changes next. */
  turn: number;
}

export const NO_PLACES: EarlyPlaces = { cards: [], seen: [], turn: 0 };

/** The next cards, after the API sent `sent`, newest first. Sites are read faster than anyone
 * can follow, so once every place is taken one card changes at a time and the others stay
 * where they are. When companies are known to belong, those are shown, in the order sent. */
export function nextPlaces(
  before: EarlyPlaces,
  sent: readonly EarlyCompany[],
  room: number,
): EarlyPlaces {
  if (!sent.length || sent.some((company) => company.checked))
    return { ...before, cards: sent.slice(0, room) };
  const waiting = sent.filter((company) => !before.seen.includes(company.key));
  const open = room - before.cards.length;
  const added = waiting.slice(0, Math.max(open, 1));
  const seen = [...before.seen, ...added.map((company) => company.key)];
  if (open > 0) return { ...before, cards: [...before.cards, ...added], seen };
  if (!added.length) return before;
  return {
    cards: before.cards.map((card, place) => (place === before.turn ? added[0] : card)),
    seen,
    turn: (before.turn + 1) % room,
  };
}
