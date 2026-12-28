/** Picking a time to send a reply later, in the founder's own time zone. */

const HOUR = 9;
export const SOONEST_MS = 2 * 60_000;
export const LATEST_MS = 30 * 24 * 60 * 60_000;

const two = (n: number) => String(n).padStart(2, "0");

/** The zone saved in settings. "UTC" is the unset default, so the browser's zone stands in. */
export function founderZone(saved: string | null | undefined, browser: string): string {
  return saved && saved !== "UTC" ? saved : browser || "UTC";
}

/** The wall clock time in `zone` at `at`, as a UTC millisecond number. */
function wall(at: number, zone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
}

/** A `datetime-local` value read as a time in `zone`, as the UTC time the API takes. */
export function fromZoned(local: string, zone: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match.map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  if (Number.isNaN(asUtc)) return null;
  // Twice, so a time next to a clock change lands on the right side of it.
  let at = asUtc - (wall(asUtc, zone) - asUtc);
  at = asUtc - (wall(at, zone) - at);
  return new Date(at).toISOString();
}

export interface QuickPick {
  label: string;
  at: string;
}

/** Tomorrow at 9 and next Monday at 9. One button when they are the same day. */
export function quickPicks(zone: string, now = new Date()): QuickPick[] {
  const today = new Date(wall(now.getTime(), zone));
  const nineIn = (days: number) => {
    const day = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + days),
    );
    const date = `${day.getUTCFullYear()}-${two(day.getUTCMonth() + 1)}-${two(day.getUTCDate())}`;
    return fromZoned(`${date}T${two(HOUR)}:00`, zone) as string;
  };
  const toMonday = (1 - today.getUTCDay() + 7) % 7 || 7;
  const tomorrow = { label: "Tomorrow 9:00", at: nineIn(1) };
  return toMonday === 1 ? [tomorrow] : [tomorrow, { label: "Monday 9:00", at: nineIn(toMonday) }];
}

/** Why this time cannot be used, or null. */
export function timeProblem(at: string | null, now = Date.now()): string | null {
  if (!at) return "Pick a date and time.";
  const ahead = Date.parse(at) - now;
  return ahead >= SOONEST_MS && ahead <= LATEST_MS
    ? null
    : "Pick a time at least 2 minutes from now and within 30 days.";
}

/** "Tue 29 Dec, 09:00" in `zone`. */
export function sendTime(at: string, zone: string): string {
  return new Date(at).toLocaleString("en-GB", {
    timeZone: zone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
