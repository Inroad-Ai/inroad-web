import type { MeetReportAction } from "./meet-report";

type Action = Pick<MeetReportAction, "kind" | "day">;

/** Where a "What to do with this" button goes. Null when there is no page that does it. */
export function reportActionHref(action: Action): string | null {
  switch (action.kind) {
    case "offer_help":
      return "/contacts?status=to_contact&reason=you_can_help";
    case "review_dismissed":
      return "/contacts?status=not_relevant";
    case "send_day":
      return action.day ? `/messages?day=${action.day}` : null;
    default:
      return null;
  }
}

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const SEND_HOUR = 9;

/** The next time it is that day at 09:00 where the user is. Null for anything but a day. */
export function nextSendTime(day: string | null, now: Date): Date | null {
  const wanted = DAYS.indexOf(day ?? "");
  if (wanted < 0) return null;
  const next = new Date(now);
  next.setDate(now.getDate() + ((wanted - now.getDay() + 7) % 7));
  next.setHours(SEND_HOUR, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 7);
  return next;
}

/** A time as a datetime-local field holds it, in the user's own time. */
export function toLocalInput(time: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  const day = `${time.getFullYear()}-${two(time.getMonth() + 1)}-${two(time.getDate())}`;
  return `${day}T${two(time.getHours())}:${two(time.getMinutes())}`;
}

/** "Tuesday 5 January, 09:00", from a datetime-local value. */
export function sendTimeText(value: string): string {
  const time = new Date(value);
  const day = time.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return `${day}, ${value.slice(11, 16)}`;
}
