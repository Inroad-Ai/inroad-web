/** A product's searches read together: every list holds what all finished searches found, and
 * each item says which searches found it, so a page can show one search or all of them. */

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

export type SearchSummary = NonNullable<FounderRun["searches"]>[number];

export const ALL_SEARCHES = "all";

/** The chosen search when the run still has it, else all of them. */
export function chosenSearch(run: Pick<FounderRun, "searches">, chosen: string | null): string {
  return chosen && (run.searches ?? []).some((s) => s.run_id === chosen) ? chosen : ALL_SEARCHES;
}

function foundBy(item: { found_in?: string[] }, search: string): boolean {
  return search === ALL_SEARCHES || (item.found_in ?? []).includes(search);
}

/** The run with only what `search` found; numbers stay as they are, so links keep working. */
export function forSearch(run: FounderRun, search: string): FounderRun {
  if (search === ALL_SEARCHES) return run;
  return {
    ...run,
    customers: (run.customers ?? []).filter((c) => foundBy(c, search)),
    competitors: (run.competitors ?? []).filter((c) => foundBy(c, search)),
    investors: (run.investors ?? []).filter((i) => foundBy(i, search)),
  };
}

/** First found by the newest search, when there was an earlier one to compare with. */
export function isNew(
  customer: Pick<FounderCustomer, "found_in">,
  run: Pick<FounderRun, "searches">,
): boolean {
  const searches = run.searches ?? [];
  const firstFoundIn = (customer.found_in ?? []).at(-1);
  return searches.length > 1 && firstFoundIn === searches[0].run_id;
}

/** "23 Dec, 15:35", in the founder's own time zone unless one is given (tests). */
export function searchWhen(summary: SearchSummary, timeZone?: string): string {
  if (!summary.finished_at) return "Unfinished search";
  const date = new Date(summary.finished_at);
  if (Number.isNaN(date.getTime())) return "Unfinished search";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
}

/** The picker's choices: all searches first, then each one, newest first. */
export function searchOptions(
  run: Pick<FounderRun, "searches" | "customers">,
  timeZone?: string,
): { id: string; label: string }[] {
  const searches = run.searches ?? [];
  return [
    { id: ALL_SEARCHES, label: `All searches (${(run.customers ?? []).length} leads)` },
    ...searches.map((summary, index) => ({
      id: summary.run_id,
      label: `${index === 0 ? "Latest search" : "Search"} of ${searchWhen(summary, timeZone)} (${summary.customers} ${summary.customers === 1 ? "lead" : "leads"} found)`,
    })),
  ];
}

/** The run whose lists to show. While a new search runs, or after one fails, the lists are
 * the last finished search's (the API reads every finished search into each run), so it
 * stands in under that search's id and numbers stay tied to it. Null: nothing finished yet. */
export function shownRun(latest: FounderRun): FounderRun | null {
  if (latest.status === "completed") return latest;
  const last = (latest.searches ?? [])[0];
  if (!last) return null;
  return { ...latest, run_id: last.run_id, status: "completed", finished_at: last.finished_at };
}
