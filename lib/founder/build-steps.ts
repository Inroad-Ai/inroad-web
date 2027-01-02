/** The steps from a website to people to write to, worked out from what has really arrived. */

import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { peopleOf } from "./facts";
import { isSearching } from "./live";
import type { FounderIntent } from "./product";

export type BuildStepId =
  "product" | "campaigns" | "competitors" | "companies" | "people" | "emails" | "investors";

export interface BuildStep {
  id: BuildStepId;
  label: string;
  state: "waiting" | "working" | "done" | "failed";
  /** How many were found; null when nothing is counted. */
  count: number | null;
}

/** The companies and who to write to come first, because that is what the founder came for.
 * Their own product, which they know, comes last. */
export const BUYERS_FIRST: BuildStepId[] = [
  "companies",
  "people",
  "emails",
  "campaigns",
  "competitors",
  "investors",
  "product",
];

const inOrderOf = <T extends { id: BuildStepId }>(parts: T[], order: BuildStepId[]): T[] =>
  [...parts].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

const hasEmail = (customer: FounderCustomer) => Boolean(customer.contact.email?.value?.trim());

export function buildSteps(
  product: Pick<FounderIntent, "product" | "customer_types">,
  run: FounderRun | null,
  reading: boolean,
): BuildStep[] {
  const searching = run !== null && isSearching(run);
  const broke = run?.status === "failed";
  const ended = run !== null && !searching;
  const customers = run?.customers ?? [];
  const people = customers.reduce((sum, customer) => sum + peopleOf(customer).length, 0);
  const found = (count: number, begun: boolean): Pick<BuildStep, "state" | "count"> => {
    // A search that broke did not find none: it did not get to look.
    if (broke && !count) return { state: "waiting", count: null };
    return {
      state: ended ? "done" : begun ? "working" : "waiting",
      count: count || (ended ? 0 : null),
    };
  };
  const market = (count: number): Pick<BuildStep, "state" | "count"> =>
    count ? { state: "done", count } : found(0, searching);
  const types = product.customer_types.length;
  const steps: BuildStep[] = [
    {
      id: "product",
      label: "Your product",
      state: product.product?.name ? "done" : reading ? "working" : "waiting",
      count: null,
    },
    {
      id: "campaigns",
      label: "Campaigns",
      state: types ? "done" : "waiting",
      count: types || null,
    },
    { id: "competitors", label: "Competitors", ...market(run?.competitors?.length ?? 0) },
    {
      id: "companies",
      label: "Companies",
      ...found(customers.length, searching),
      ...(broke && !customers.length ? { state: "failed" as const } : {}),
    },
    { id: "people", label: "People", ...found(people, searching && customers.length > 0) },
    {
      id: "emails",
      label: "Email addresses",
      ...found(customers.filter(hasEmail).length, searching && people > 0),
    },
    { id: "investors", label: "Investors", ...market(run?.investors?.length ?? 0) },
  ];
  return inOrderOf(steps, BUYERS_FIRST);
}
