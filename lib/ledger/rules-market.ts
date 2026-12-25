import { DATA } from "./data";
import { MARKET } from "./own-market";
import type { MarketPart } from "./own-market";
import { inList, inOrder, marketParts, missedOnes } from "./rules-preview";
import type { Rules } from "./rules-preview";
import { nextRun } from "./settings-store";

export interface MarketNow {
  /** The parts with numbers, in the order of the rules. */
  parts: MarketPart[];
  /** Parts the person wants counted. They have no numbers until the next count. */
  coming: string[];
}

/** The market as the rules in use want it: parts left out are gone, and new ones are named. */
export function marketWith(rules: Rules): MarketNow {
  return {
    parts: inOrder(marketParts(), rules).flatMap(({ candidate }) => {
      const part = MARKET.find((entry) => entry.name === candidate.name);
      return part && inList(candidate, rules) ? [part] : [];
    }),
    coming: missedOnes("map")
      .filter((entry) => inList(entry, rules))
      .map((entry) => entry.name),
  };
}

/** "Medical devices comes on the map after the next count, tomorrow at 08:00." */
export function comingLine(coming: string[], settings: Parameters<typeof nextRun>[0]): string {
  const last = coming.at(-1);
  if (!last) return "";
  const names = coming.length > 1 ? `${coming.slice(0, -1).join(", ")} and ${last}` : last;
  const next = nextRun(settings);
  const start = `${names} ${coming.length > 1 ? "come" : "comes"} on the map`;
  if (next === "Not planned")
    return `${start} when we count again. Every day is off in your settings.`;
  const when = /^(Today|Tomorrow)/.test(next) ? next.toLowerCase() : `on ${next}`;
  return `${start} after the next count, ${when}.`;
}

/** Which sliders count the most now, in their own words. */
export function orderLine(values: number[]): string {
  const top = Math.max(...values);
  const names = DATA.map.rules.sliders.map((slider) => slider.name.toLowerCase());
  const most = names.filter((_, index) => values[index] === top);
  if (top <= 1) return "Every rule is on ignore, so the order says nothing";
  if (most.length === names.length) return "Every rule counts the same";
  const last = most.at(-1) ?? "";
  return `What counts most: ${most.length > 1 ? `${most.slice(0, -1).join(", ")} and ${last}` : last}`;
}
