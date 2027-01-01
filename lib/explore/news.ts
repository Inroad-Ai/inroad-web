import type { ExploreFeedMove, ExploreMove } from "@/lib/data/explore";

import { counted } from "./lists";

const DAY_MS = 86_400_000;
const WEEK_DAYS = 7;

/** "Today", "Yesterday", then the day: "12 Dec". Days are counted in UTC, so the date is too. */
export function dayOf(daysAgo: number, now: Date = new Date()): string {
  if (daysAgo <= 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return new Date(now.getTime() - daysAgo * DAY_MS).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Who the news is about: the start of the headline when it names them, else their site. */
export function companyOf(move: Pick<ExploreMove, "text" | "domain">): string {
  const words = move.text.split(" ");
  const verb = words.findIndex((w) => /^(raised|posted|launched|added|hired|opened)$/.test(w));
  return verb > 0 ? words.slice(0, verb).join(" ") : (move.domain?.replace(/^www\./, "") ?? "");
}

/** Home's one line: how much is new in the person's industry. `null` while it loads. */
export function newsLine(name: string, moves: readonly ExploreMove[] | null): string {
  if (moves === null) return `Reading the news in ${name}.`;
  if (moves.length === 0) return `No news in ${name} in the last 30 days.`;
  const fresh = moves.filter((m) => m.daysAgo < WEEK_DAYS).length;
  return fresh
    ? `${counted(fresh, "new story", "new stories")} in ${name} this week.`
    : `Nothing new in ${name} this week. The last 30 days are below.`;
}

export interface HomeNews {
  goal: ExploreFeedMove[];
  followed: ExploreFeedMove[];
  newest: ExploreFeedMove[];
}

/** Home's three lists, each story in one of them only: what the person follows comes first,
 * then the goal's industry, then the rest. */
export function homeNews(
  goal: { slug: string; name: string } | undefined,
  moves: readonly ExploreMove[],
  feed: { items: readonly ExploreFeedMove[]; newest: readonly ExploreFeedMove[] },
): HomeNews {
  const followed = new Set(feed.items.map((m) => m.id));
  return {
    followed: [...feed.items],
    goal: goal
      ? moves
          .filter((m) => !followed.has(m.id))
          .map((m) => ({ ...m, industrySlug: goal.slug, industryName: goal.name }))
      : [],
    newest: feed.newest.filter((m) => m.industrySlug !== goal?.slug && !followed.has(m.id)),
  };
}
