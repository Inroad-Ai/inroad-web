/** Dates of a founder's reminders, in the founder's own time zone. */

/** Reminders are for a day; they come up in the morning. */
const HOUR = 9;

const two = (value: number) => String(value).padStart(2, "0");

/** The value a date input takes. */
export function dateValue(date: Date): string {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** The moment a picked day comes up, or null when the input is not a date. */
export function dueAt(day: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!match) return null;
  const [, year, month, date] = match.map(Number);
  return new Date(year, month - 1, date, HOUR).toISOString();
}

export function daysFrom(now: Date, days: number): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, HOUR);
}

/** The next Friday after today. */
export function nextFriday(now: Date = new Date()): Date {
  return daysFrom(now, (5 - now.getDay() + 7) % 7 || 7);
}

/** True on the day it is for and after. */
export function isDueToday(iso: string, now: Date = new Date()): boolean {
  return Date.parse(iso) < daysFrom(now, 1).setHours(0);
}

/** "Today", "Tomorrow" or "3 Jan". */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const day = dateValue(new Date(iso));
  if (day === dateValue(now)) return "Today";
  if (day === dateValue(daysFrom(now, 1))) return "Tomorrow";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
