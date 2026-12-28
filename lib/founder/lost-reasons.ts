/** Why customers said no: the reasons to pick from, and how they add up. */

export const MAX_LOST_REASON = 200;

export const LOST_REASONS: { value: string; one: string; many: string }[] = [
  {
    value: "They already use another tool",
    one: "already uses another tool",
    many: "already use another tool",
  },
  {
    value: "No budget this year",
    one: "has no budget this year",
    many: "have no budget this year",
  },
  { value: "Not the right time", one: "says it is not the time", many: "say it is not the time" },
  { value: "They do not need it", one: "does not need it", many: "do not need it" },
];

export const NO_REASON = "No reason yet";

export interface ReasonGroup<Card> {
  reason: string;
  cards: Card[];
}

/** The cards under each reason, the most common first and those with no reason last. */
export function byReason<Card extends { lostReason: string | null }>(
  cards: Card[],
): ReasonGroup<Card>[] {
  const groups = new Map<string, Card[]>();
  for (const card of cards) {
    const reason = card.lostReason?.trim() || NO_REASON;
    groups.set(reason, [...(groups.get(reason) ?? []), card]);
  }
  const last = (reason: string) => (reason === NO_REASON ? 1 : 0);
  return [...groups]
    .map(([reason, held]) => ({ reason, cards: held }))
    .sort((a, b) => last(a.reason) - last(b.reason) || b.cards.length - a.cards.length);
}

const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

const word = (count: number) => WORDS[count - 1] ?? String(count);

/** "Two already use another tool, one has no budget this year." Empty when no reason is
 * written down. Reasons the founder typed are counted together. */
export function reasonLine(cards: { lostReason: string | null }[]): string {
  let other = 0;
  const parts: { count: number; text: string }[] = [];
  for (const group of byReason(cards)) {
    if (group.reason === NO_REASON) continue;
    const known = LOST_REASONS.find((each) => each.value === group.reason);
    const count = group.cards.length;
    if (!known) other += count;
    else parts.push({ count, text: `${word(count)} ${count === 1 ? known.one : known.many}` });
  }
  if (other) parts.push({ count: other, text: `${word(other)} had another reason` });
  if (!parts.length) return "";
  const line = parts.map((part) => part.text).join(", ");
  return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
}
