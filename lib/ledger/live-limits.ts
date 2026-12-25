import type { FoundView } from "./live-run";
import { daysText } from "./settings-store";
import type { Settings } from "./settings-store";

/** "10 companies a day" gives 10. "All changes" gives no end. */
export function limitOf(dailyLimit: string): number {
  const count = Number.parseInt(/\d+/.exec(dailyLimit)?.[0] ?? "", 10);
  return Number.isNaN(count) ? Infinity : count;
}

/** The names over the limit. Those that an order leaves out do not count. */
export function waitingOnes(found: FoundView[], dailyLimit: string): Set<string> {
  const kept = found.filter((entry) => !entry.skippedBy);
  return new Set(kept.slice(limitOf(dailyLimit)).map((entry) => entry.name));
}

export const limitText = (dailyLimit: string) =>
  limitOf(dailyLimit) === Infinity
    ? "We show you every change."
    : /^The /.test(dailyLimit)
      ? `We show you ${dailyLimit.replace("The", "the")}.`
      : `We look for up to ${dailyLimit}.`;

/** What happens when the person is away. Today is Monday 4 January, so a week ends on 11 January. */
export const awayText = (settings: Pick<Settings, "stopWhenIdle" | "days">) =>
  settings.stopWhenIdle
    ? "If you do nothing here for a week, we stop on 11 January. Your list stays."
    : `We go on ${daysText(settings.days)}, also when you are away.`;
