/** A search that is still running, shown with the customers it has found so far. The
 * API sends them in the same shape as the final list, ranked, and they can grow and change
 * order between two looks at the run. */

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { companyKey, customerHref, foundThrough } from "./customers";

export const isSearching = (run: Pick<FounderRun, "status">): boolean =>
  run.status === "pending" || run.status === "running";

/** Found by the running search and not researched yet, so there is no reason, proof or
 * anyone to write to. A finished search has none of these. */
export const isChecking = (customer: Pick<FounderCustomer, "checking">): boolean =>
  customer.checking === true;

export const checked = (customers: FounderCustomer[]): FounderCustomer[] =>
  customers.filter((customer) => !isChecking(customer));

/** "Found through Web search, Job posts". */
export function foundLine(customer: FounderCustomer): string | null {
  const sources = foundThrough(customer);
  return sources.length ? `Found through ${sources.join(", ")}` : null;
}

export const POLL_MS = 4000;
const EARLY_POLL_MS = 1500;
const EARLY_MS = 30_000;

/** How long to wait before reading a running search again. The first companies show in the
 * first seconds, so a new search is read more often. */
export function searchPollMs(createdAt: string, now: number): number {
  return now - Date.parse(createdAt) < EARLY_MS ? EARLY_POLL_MS : POLL_MS;
}

/** A search still running, with only the customers it has found so far. After an earlier
 * search the API reads the earlier lists in too, so those are left out here. Null until it
 * has found someone. */
export function liveRun(latest: FounderRun | null): FounderRun | null {
  if (!latest || !isSearching(latest)) return null;
  const all = latest.customers ?? [];
  const customers =
    (latest.searches ?? []).length > 0
      ? all.filter((customer) => (customer.found_in ?? []).includes(latest.run_id))
      : all;
  if (customers.length === 0) return null;
  return customers.length === all.length ? latest : { ...latest, customers };
}

/** The same for competitors and investors, which arrive before most companies do. */
export function liveMarket(
  latest: FounderRun | null,
  list: "competitors" | "investors",
): FounderRun | null {
  return latest && isSearching(latest) && latest[list]?.length ? latest : null;
}

/** "Still searching. 6 companies found so far." */
export function foundSoFar(count: number, one = "company", many = "companies"): string {
  return `Still searching. ${count} ${count === 1 ? one : many} found so far.`;
}

/** The order to show a growing list in: companies already on screen keep their places, and
 * new ones go below them in rank order, so rows do not move while the founder reads them. A
 * company that dropped out of the list leaves its place. */
export function steadyOrder(shown: readonly string[], customers: FounderCustomer[]): string[] {
  const now = new Set(customers.map(companyKey));
  // A company found by name alone gets its website once checked, and with it a new key: it
  // takes over the place it had.
  const renamed = new Map(
    customers.map((c) => [`${c.kind}:${c.name.trim().toLowerCase()}`, companyKey(c)]),
  );
  const kept = shown.flatMap((key) => {
    if (now.has(key)) return [key];
    const next = renamed.get(key);
    return next && !shown.includes(next) ? [next] : [];
  });
  const known = new Set(kept);
  const added = [...customers]
    .sort((a, b) => a.rank - b.rank)
    .map(companyKey)
    .filter((key) => !known.has(key) && known.add(key));
  return [...kept, ...added];
}

/** `items` in the order of `keys`; anything not in `keys` goes last, as it came. */
export function inOrder<T>(items: T[], keys: readonly string[], keyOf: (item: T) => string): T[] {
  const place = new Map(keys.map((key, index) => [key, index]));
  return items
    .map((item, index) => ({ item, at: place.get(keyOf(item)) ?? keys.length + index }))
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item);
}

export const sameOrder = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((key, index) => key === b[index]);

/** A customer's page. While a search runs (`moving`) the address names the company, not only
 * its number, so it still opens the same company after the list changes. A new search over an
 * earlier list is opened in that list, which is the one the customer page shows meanwhile. */
export function liveCustomerHref(
  run: FounderRun,
  customer: FounderCustomer,
  moving: boolean = isSearching(run),
): string {
  if (!moving) return customerHref(run.run_id, customer.rank);
  const list = isSearching(run) ? ((run.searches ?? [])[0]?.run_id ?? run.run_id) : run.run_id;
  return customerHref(list, customer.rank, companyKey(customer));
}
