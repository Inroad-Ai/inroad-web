import type { WorkItem } from "@/lib/api-client/client";

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A site as people say it: no https, no www, no path. */
export const siteName = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

const of = (item: WorkItem, before: string, alone: string) =>
  item.about
    ? `${before} ${item.kind === "product_read" ? siteName(item.about) : item.about}`
    : alone;

/** Customer searches that look for one thing only. */
const SMALL_SEARCH: Record<
  NonNullable<WorkItem["task"]>,
  { running: string; ended: string; found: (found: number) => string }
> = {
  competitors: {
    running: "Looking for more competitors",
    ended: "Search for more competitors",
    found: (n) => (n ? `${count(n, "competitor")} found` : "No new competitor"),
  },
  investors: {
    running: "Looking for more investors",
    ended: "Search for more investors",
    found: (n) => (n ? `${count(n, "investor")} found` : "No new investor"),
  },
  check: {
    running: "Reading companies that could fit",
    ended: "Check of companies that could fit",
    found: (n) =>
      n ? `${count(n, "company", "companies")} joined your list` : "None of them fits",
  },
};

/** What a running or finished job is, in one line. */
export function workTitle(item: WorkItem): string {
  const running = item.status === "running";
  switch (item.kind) {
    case "job_search":
      return running ? "Finding jobs that fit you" : "Job search";
    case "company_research":
      return of(
        item,
        running ? "Reading" : "Read",
        running ? "Reading a company" : "Read a company",
      );
    case "contact_search":
      return of(
        item,
        running ? "Finding who to write to at" : "Looked for people at",
        running ? "Finding who to write to" : "Looked for people",
      );
    case "draft":
      return of(
        item,
        running ? "Writing to" : "Message to",
        running ? "Writing a message" : "Message",
      );
    case "customer_search":
      if (item.task) return SMALL_SEARCH[item.task][running ? "running" : "ended"];
      return of(
        item,
        running ? "Finding customers for" : "Customer search for",
        running ? "Finding customers" : "Customer search",
      );
    case "product_read":
      return of(
        item,
        running ? "Reading" : "Read",
        running ? "Reading your site" : "Read your site",
      );
    case "people_search":
      return running ? "Finding people to meet" : "People search";
  }
}

/** What came of a finished job. */
export function workResult(item: WorkItem): string {
  if (item.status === "failed") return item.error ?? "It did not finish.";
  const found = item.found ?? null;
  switch (item.kind) {
    case "job_search":
      if (found === null) return "Finished";
      return found > 0 ? `${count(found, "job")} added` : "Nothing new fit well enough";
    case "contact_search":
      return found ? `${count(found, "person", "people")} found` : "Nobody is listed publicly";
    case "customer_search":
      if (found === null) return "Finished";
      if (item.task) return SMALL_SEARCH[item.task].found(found);
      return found > 0 ? `${count(found, "customer")} found` : "No customers found";
    case "people_search":
      if (found === null) return "Finished";
      return found > 0 ? `${count(found, "person", "people")} found` : "Nobody new found";
    case "draft":
      return "Written, waiting for you";
    case "company_research":
      return "Page updated";
    case "product_read":
      return "Details read";
  }
}

/** Where to see it, or null when there is nothing to open. */
export function workHref(item: WorkItem): string | null {
  switch (item.kind) {
    case "company_research":
    case "contact_search":
      return item.company_id ? `/companies/${item.company_id}` : null;
    case "draft":
      return item.person_id ? `/messages/new?person=${item.person_id}` : null;
    case "people_search":
      return "/contacts";
    case "product_read":
      return "/product";
    default:
      return "/companies";
  }
}
