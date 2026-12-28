/** Words and checks for the controls around a founder search. */

/** A run the founder stopped: the API ends it with this code and keeps what was found. */
export const isStopped = (run: { error_code?: string | null }): boolean =>
  run.error_code === "stopped";

/** "Next look: Tue, 5 Jan". Null when searches are off. */
export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The picked days with one added or taken away. The last one stays, since a
 * repeat search needs a day to run on. */
export function toggleDay(days: number[], day: number): number[] {
  if (!days.includes(day)) return [...days, day].sort((a, b) => a - b);
  return days.length > 1 ? days.filter((other) => other !== day) : days;
}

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
