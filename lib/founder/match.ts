/** The order to show companies in, and which ones to start with. */

import type { FounderCustomer } from "@/lib/api-client/client";

import { ratingOf, type FitRating } from "./fit";
import type { ContactState } from "./leads";
import { isChecking } from "./live";

const FIT: Record<FitRating, number> = { strong: 4, good: 3, partial: 2, unclear: 1 };
const REACH: Record<ContactState, number> = { ready: 3, unsure: 2, company: 1, none: 0 };

interface Matched {
  customer: FounderCustomer;
  state: ContactState;
}

/** 4 for a best match down to 1; 0 when it is not rated yet. */
export function fitLevel(customer: FounderCustomer): number {
  const rating = ratingOf(customer);
  return rating ? FIT[rating] : 0;
}

/** Best match first, then the ones that can be written to, then the search's own order. */
export function bestFirst<T extends Matched>(leads: T[]): T[] {
  return [...leads].sort(
    (a, b) =>
      fitLevel(b.customer) - fitLevel(a.customer) ||
      REACH[b.state] - REACH[a.state] ||
      a.customer.rank - b.customer.rank,
  );
}

/** Worth starting with: a close match with somebody named, or with a way to reach them. */
export function isPotential({ customer, state }: Matched): boolean {
  if (isChecking(customer)) return false;
  const rating = ratingOf(customer);
  if (rating !== "strong" && rating !== "good") return false;
  return Boolean(customer.contact.person) || state === "ready";
}
