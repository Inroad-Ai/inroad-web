/** Searches for one thing (more competitors, more investors, a check of the companies nobody
 * read), and the companies that could still fit. */

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { foundLine, isChecking, isSearching } from "./live";
import { shownRun, type ListName } from "./searches";

export type SearchTask = NonNullable<FounderRun["task"]>;
export type MoreTask = Exclude<SearchTask, "all">;

/** The API reads at most this many in one check. */
export const CHECK_AT_ONCE = 20;

interface Words {
  /** The button, and what the failed notice tells them to press again. */
  button: string;
  /** Asked before it starts. */
  title: string;
  body: string;
  /** Above the list while it runs. */
  heading: string;
  tagline: string;
}

export const SEARCH_WORDS: Record<SearchTask, Words> = {
  all: {
    button: "Find more companies",
    title: "Find more companies?",
    body: "We search again with your product as it is saved now, skip the companies you already have, and it takes about 2 to 3 minutes. New companies, competitors and investors join your lists; nothing you have now is removed. Pick one search or all of them with Show.",
    heading: "A new search is running",
    tagline: "New companies join this list as they are found. Nothing here is removed.",
  },
  competitors: {
    button: "Find more competitors",
    title: "Find more competitors?",
    body: "We search the web for products like yours, skip the ones you already have, and add what is new to this list. It takes about a minute and uses search credits.",
    heading: "Looking for more competitors",
    tagline: "New ones join your list. Nothing here is removed.",
  },
  investors: {
    button: "Find more investors",
    title: "Find more investors?",
    body: "We read funding news and portfolio pages for your competitors, starting with the ones we know no investor for. It takes about a minute and uses search credits.",
    heading: "Looking for more investors",
    tagline: "New ones join your list. Nothing here is removed.",
  },
  check: {
    button: "Check them now",
    title: "Check these companies now?",
    body: "We read each website and decide the same way as for the rest of your list. Ones that fit join it, and the others leave. It takes about a minute and uses search credits.",
    heading: "Reading the companies that could fit",
    tagline: "Ones that fit join your list when it ends.",
  },
};

export const taskOf = (run: Pick<FounderRun, "task">): SearchTask => run.task ?? "all";

/** A run with the companies nobody read apart, so no list or number counts them as found. */
export type SplitRun = FounderRun & { couldFit?: FounderCustomer[] };

export function splitRun(run: FounderRun): SplitRun {
  const customers = run.customers ?? [];
  const waits = (customer: FounderCustomer) => customer.checked === false && !isChecking(customer);
  return {
    ...run,
    customers: customers.filter((customer) => !waits(customer)),
    couldFit: customers.filter(waits),
  };
}

/** For screens about the whole pipeline: a search for one thing leaves them as they were. */
export function wholeSearch<T extends FounderRun>(run: T | null): T | FounderRun | null {
  if (!run || taskOf(run) === "all" || run.status === "completed") return run;
  return shownRun(run);
}

/** "12 more companies could fit" */
export const couldFitTitle = (count: number): string =>
  `${count} more ${count === 1 ? "company" : "companies"} could fit`;

/** Why a company nobody read is worth a look: what it was found for, in its own words first. */
export function whyExplore(customer: FounderCustomer): string {
  if (customer.why?.trim()) return customer.why.trim();
  const quote = customer.proof?.find((proof) => proof.quote.trim())?.quote.trim();
  if (quote) return quote;
  const query = customer.found_with?.find((found) => found.query.trim())?.query.trim();
  if (query) return `Came up when we searched for "${query}"`;
  return foundLine(customer) ?? "Came up in a search for customers like yours";
}

// Searches saved before companies were marked say it in a note instead.
const OLD_NOT_CHECKED = /customers were not checked/i;

/** The notes that belong on this list: a search for competitors says nothing about people. */
export function notesFor(run: Pick<FounderRun, "task" | "notes">, list: ListName): string[] {
  const task = taskOf(run);
  const about: ListName = task === "competitors" || task === "investors" ? task : "customers";
  return about === list ? (run.notes ?? []).filter((note) => !OLD_NOT_CHECKED.test(note)) : [];
}

export const isRunningTask = (run: FounderRun | null, task: SearchTask): boolean =>
  run !== null && isSearching(run) && taskOf(run) === task;
