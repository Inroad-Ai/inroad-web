import type { Sourced } from "@/lib/workspace/types";

/** "2026-12-03" as "3 Dec 2026"; anything that is not a plain date comes back null. */
export function plainDate(text: string | null | undefined): string | null {
  const day = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(text?.trim() ?? "");
  if (!day) return null;
  const date = new Date(Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3])));
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
}

/** Read from the posting, the job board or the news: never our judgement. */
const READ = [
  /^open role on /i,
  /^hiring post on /i,
  /^funding news/i,
  /^company site checked$/i,
  /^no open role verified yet$/i,
  /^(remote|on-?site|hybrid)\b/i,
  /, with .*(visa|sponsor|relocat)/i,
];

/** Your profile set beside the posting: counted or matched word for word. */
const COMPARED = [
  /^matches your target /i,
  /^role matches what you are looking for/i,
  /^\d+ of \d+ /,
  /^it names \d+ /i,
  /^\w+ level, /i,
];

function worded(text: string): string {
  return text
    .replace(/^(\d+ of \d+) it asks for/i, "$1 skills it asks for")
    .replace(/ level, fits your (\d+ years?)$/i, " level, right for your $1 of experience")
    .replace(/ level, a step from your (\d+ years?)$/i, " level, close to your $1 of experience")
    .replace(/^It names (\d+) of yours$/i, (_, count: string) =>
      count === "1" ? "It names 1 of your skills" : `It names ${count} of your skills`,
    )
    .replace(/\d{4}-\d{2}-\d{2}/g, (iso) => plainDate(iso) ?? iso);
}

/** A match reason with where it came from. Only a guess of ours is marked Inferred. */
export function matchReason(raw: string): Sourced {
  const text = raw.trim();
  const days = /^(today|(\d+) days? ago)$/i.exec(text);
  if (days) {
    // Counted on the day the match was saved, so it is never shown as today's count.
    const count = days[2];
    return {
      text: count
        ? `Posted ${count} ${count === "1" ? "day" : "days"} before we found it`
        : "Posted the day we found it",
      source: "public",
    };
  }
  const source = READ.some((rule) => rule.test(text))
    ? "public"
    : COMPARED.some((rule) => rule.test(text))
      ? "compared"
      : "inferred";
  return { text: worded(text), source };
}

/** The same reason said twice, from two places, is shown once. */
export function uniqueReasons(reasons: Sourced[]): Sourced[] {
  const seen = new Set<string>();
  return reasons.filter(({ text }) => {
    const key = text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** The one reason to show where there is room for one: why it fits, before proof
 * that the job exists. */
export function mainReason(raw: string[] | null | undefined): string | null {
  const reasons = (raw ?? []).map(matchReason);
  return (reasons.find(({ source }) => source !== "public") ?? reasons[0])?.text ?? null;
}

/** What a posting's stored date says. A date stands alone; older rows hold the
 * post's own words, which are a quote and not a date. */
export function postedLine(text: string | null | undefined): string | null {
  const date = plainDate(text);
  return date ? `Posted ${date}` : null;
}

const OLD_AFTER_MS = 90 * 86_400_000;

/** Posted over 90 days ago, by its stored date: matching no longer offers these. */
export function isOldPosting(text: string | null | undefined, now = Date.now()): boolean {
  return plainDate(text) !== null && now - Date.parse(text ?? "") > OLD_AFTER_MS;
}
