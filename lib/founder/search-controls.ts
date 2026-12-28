/** Words and checks for the controls around a founder search. */

/** A run the founder stopped: the API ends it with this code and keeps what was found. */
export const isStopped = (run: { error_code?: string | null }): boolean =>
  run.error_code === "stopped";

export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The picked days with one added or taken away. The last one stays, since a
 * repeat search needs a day to run on. */
export function toggleDay(days: number[], day: number): number[] {
  if (!days.includes(day)) return [...days, day].sort((a, b) => a - b);
  return days.length > 1 ? days.filter((other) => other !== day) : days;
}

/** How many companies a day the repeat search may add; null is no limit. */
export const DAILY_LIMITS: readonly (number | null)[] = [null, 5, 10, 20, 50];

export const limitLabel = (limit: number | null) =>
  limit === null ? "As many as we find" : `${limit} ${limit === 1 ? "company" : "companies"} a day`;

/** The choices, with one saved elsewhere kept in its place. */
export function limitChoices(current: number | null): (number | null)[] {
  if (DAILY_LIMITS.includes(current)) return [...DAILY_LIMITS];
  return [...DAILY_LIMITS, current].sort((a, b) => (a ?? 0) - (b ?? 0));
}

export const hourText = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

// The API's own gap between the two looks on a Monday, and its first hour when none is picked.
const MONDAY_GAP_HOURS = 6;
const DEFAULT_HOUR = 8;

interface Times {
  frequency: string;
  hour?: number | null;
  days?: number[];
  monday_twice?: boolean;
}

/** Whether a second look on Monday is possible, and the words that go with it. */
export function mondayTwice({ hour, days }: Times): { possible: boolean; hint: string } {
  const first = hour ?? DEFAULT_HOUR;
  const second = first + MONDAY_GAP_HOURS;
  if (days?.length && !days.includes(0))
    return { possible: false, hint: "Pick Monday to use this." };
  if (second > 23) {
    return {
      possible: false,
      hint: `Pick ${hourText(23 - MONDAY_GAP_HOURS)} or earlier to use this.`,
    };
  }
  return { possible: true, hint: `Twice, at ${hourText(first)} and ${hourText(second)}.` };
}

/** Each day we look, with its times. Empty unless a daily search has a time. */
export function weekLooks(times: Times): { day: string; at: string }[] {
  const { frequency, hour, days, monday_twice: twice } = times;
  if (frequency !== "daily" || hour === null || hour === undefined) return [];
  return (days ?? []).map((day) => ({
    day: WEEK_DAYS[day] ?? "",
    at:
      day === 0 && twice && mondayTwice(times).possible
        ? `${hourText(hour)} and ${hourText(hour + MONDAY_GAP_HOURS)}`
        : hourText(hour),
  }));
}

/** "Next look: Tue, 5 Jan". Null when searches are off. */
export function nextLookText(next: string | null | undefined): string | null {
  if (!next) return null;
  const day = new Date(next);
  if (Number.isNaN(day.getTime())) return null;
  return `Next look: ${day.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })}`;
}

/** Why the example company cannot be used, or null when it can. */
export function exampleProblem(value: string): string | null {
  const company = value.trim();
  if (company.length < 2) return "Type a company name or website.";
  if (/\S+@\S+\.\S+/.test(company)) return "Use a company name or website, not an email address.";
  return null;
}

/** "Harbor Health and 2 more" from a notice's names and total. */
export function foundNames(names: string[], found: number): string {
  const shown = names.slice(0, 2);
  const rest = found - shown.length;
  if (rest > 0) return `${shown.join(", ")} and ${rest} more`;
  return shown.join(" and ");
}
