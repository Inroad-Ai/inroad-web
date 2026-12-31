import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

import { isChecking } from "./live";
import { isComplete, type FounderIntent } from "./product";

export type HomeCard =
  "customers" | "empty" | "searching" | "failed" | "ready" | "site-step" | "product-step";

export function homeCard(
  product: FounderIntent,
  run: FounderRun | null,
  siteStepShown: boolean,
): HomeCard {
  if (!run && siteStepShown) return "site-step";
  if (run?.status === "completed") return (run.customers?.length ?? 0) > 0 ? "customers" : "empty";
  if (run?.status === "pending" || run?.status === "running") return "searching";
  if (!isComplete(product)) return "product-step";
  return run ? "failed" : "ready";
}

/** The few customers Home leads with: ones with a named buyer first, since those can be written
 * to now, each group in the search's own order. Ones still being checked come last. */
export function bestCustomers(customers: FounderCustomer[], count: number): FounderCustomer[] {
  const named = (customer: FounderCustomer) => (customer.contact.person ? 0 : 1);
  const checking = (customer: FounderCustomer) => (isChecking(customer) ? 1 : 0);
  return [...customers]
    .sort((a, b) => checking(a) - checking(b) || named(a) - named(b) || a.rank - b.rank)
    .slice(0, count);
}
