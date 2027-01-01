/** Step 1's title and subtitle, and the one line under the person's name. */

import type { PrefillRow } from "@/lib/api-client/pending-paths";

export type LookupState = "loading" | "found" | "thin" | "nothing" | "down";

export interface Job {
  company?: string | null;
  title?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

/** Year and month as one number, or null when the date cannot be read. */
function dateValue(text: string | null | undefined): number | null {
  const year = text?.match(/\b(19|20)\d{2}\b/)?.[0];
  if (!year) return null;
  const month = text?.match(/\b\d{4}-(\d{1,2})\b/)?.[1];
  return Number(year) * 100 + (month ? Number(month) : 0);
}

/** Oldest first. Resumes list the newest first, so a list without readable dates is reversed. */
export function jobsOldestFirst<T extends Job>(jobs: readonly T[]): T[] {
  const dated = jobs.map((job, index) => ({ job, index, at: dateValue(job.start_date) }));
  if (dated.some((entry) => entry.at === null)) return [...jobs].reverse();
  return dated
    .sort((left, right) => (left.at ?? 0) - (right.at ?? 0) || right.index - left.index)
    .map((entry) => entry.job);
}

const named = (text: string, first: string) => (first ? `${text}, ${first}.` : `${text}.`);

/** The places the lookup reads, in words, for the lines that say what it does. */
export const LOOKUP_PLACES = "a company website, GitHub and Gravatar";

export function greeting(input: {
  lookup: LookupState;
  firstName: string;
  jobs: readonly Job[];
  /** The person stopped the lookup, so nothing can be said about what it found. */
  skipped?: boolean;
  /** How many facts are on the card. With none, the card has only a name to check. */
  facts?: number;
}): {
  title: string;
  subtitle: string;
} {
  const first = input.firstName.trim();
  if (input.lookup === "loading") {
    return {
      title: named("Nice to meet you", first),
      subtitle: `We are checking public pages that match your email: ${LOOKUP_PLACES}. It takes a few seconds, and you can skip it.`,
    };
  }
  const companies = jobsOldestFirst(input.jobs.filter((job) => job.company?.trim()));
  const oldest = companies[0]?.company?.trim();
  const latest = companies[companies.length - 1]?.company?.trim();
  if (companies.length >= 2 && oldest && latest && oldest !== latest) {
    return {
      title: named("That is quite a path", first),
      subtitle: `From ${oldest} to ${latest}. Let us find what comes next.`,
    };
  }
  if (input.lookup === "down") {
    return {
      title: named("Nice to meet you", first),
      subtitle:
        "The lookup is slower than usual and did not finish. Tell us about yourself and carry on.",
    };
  }
  if (input.lookup === "nothing") {
    return {
      title: named("A fresh page", first),
      subtitle: input.skipped
        ? "You skipped the lookup. Add your name, and a line or a link if you like."
        : `We checked public pages that match your email (${LOOKUP_PLACES}) and found none. That is fine: your name is enough to go on.`,
    };
  }
  if (input.facts === 0) {
    return {
      title: named("There you are", first),
      subtitle: "We found your name and nothing else public. Add anything you want us to know.",
    };
  }
  return {
    title: named("There you are", first),
    subtitle: "This is what is public about you. Fix anything that is wrong.",
  };
}

/** "Backend Engineer at Northwind Labs, Karachi", from whichever facts are there. */
export function headline(rows: readonly Pick<PrefillRow, "key" | "value">[]): string {
  const value = (key: PrefillRow["key"]) =>
    rows.find((row) => row.key === key)?.value?.trim() ?? "";
  const role = value("role");
  const company = value("company");
  const work = role && company ? `${role} at ${company}` : role || company;
  return [work, value("location")].filter(Boolean).join(", ");
}
