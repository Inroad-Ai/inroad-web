/** A search that is still running, shown with the customers it has found so far. The
 * API sends them in the same shape as the final list, ranked, and they can grow and change
 * order between two looks at the run. */

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { companyKey, customerHref } from "./customers";

export const isSearching = (run: Pick<FounderRun, "status">): boolean =>
  run.status === "pending" || run.status === "running";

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

/** "Still searching. 6 companies found so far." */
export function foundSoFar(count: number): string {
  return `Still searching. ${count} ${count === 1 ? "company" : "companies"} found so far.`;
}

/** The order to show a growing list in: companies already on screen keep their places, and
 * new ones go below them in rank order, so rows do not move while the founder reads them. A
 * company that dropped out of the list leaves its place. */
export function steadyOrder(shown: readonly string[], customers: FounderCustomer[]): string[] {
  const now = new Set(customers.map(companyKey));
  const kept = shown.filter((key) => now.has(key));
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
