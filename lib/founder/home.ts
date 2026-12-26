import type { FounderCustomer, FounderRun } from "@/lib/api-client/client";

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

/** The best customers first, by the API's rank. */
export function bestCustomers(
  run: Pick<FounderRun, "customers">,
  count: number,
): FounderCustomer[] {
  return [...(run.customers ?? [])].sort((a, b) => a.rank - b.rank).slice(0, count);
}
