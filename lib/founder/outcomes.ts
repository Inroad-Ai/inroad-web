/** How far a customer has got through calls and yes or no answers, from the calls list. */

import type { FounderContact } from "@/lib/api-client/client";

import type { FounderCallSummary } from "./calls-api";
import { contactColumn, type BoardColumn } from "./deals";

export type Reached = "call" | "customer";

export function reachedOf(call: Pick<FounderCallSummary, "starts_at" | "result">): Reached | null {
  if (call.result === "won") return "customer";
  return call.result !== "no" && call.starts_at ? "call" : null;
}

/** By the company's key. A company with a yes stays a customer whatever its other calls say. */
export function reachedByCompany(
  contacts: Pick<FounderContact, "person_id" | "product_id" | "customer_key">[],
  calls: FounderCallSummary[],
  productId: string,
): Map<string, Reached> {
  const byPerson = new Map(calls.map((call) => [call.person_id, call]));
  const reached = new Map<string, Reached>();
  for (const contact of contacts) {
    const call = byPerson.get(contact.person_id);
    const got = call && contact.product_id === productId ? reachedOf(call) : null;
    if (got && reached.get(contact.customer_key) !== "customer") {
      reached.set(contact.customer_key, got);
    }
  }
  return reached;
}

/** The deals column of one message, or null when nothing is written or they said no. */
export function contactStage(
  contact: Pick<FounderContact, "person_id" | "status">,
  calls: Map<string, FounderCallSummary>,
): BoardColumn | null {
  const call = calls.get(contact.person_id);
  if (call?.result === "no") return null;
  const reached = call ? reachedOf(call) : null;
  if (reached) return reached === "call" ? "call_booked" : "customer";
  return contactColumn(contact.status);
}
