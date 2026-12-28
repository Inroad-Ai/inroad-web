import type { CompanyDetail } from "@/lib/types";

import { reachableRow } from "./reachable";

type PersonRow = CompanyDetail["people"][number];

export interface ContactChoice {
  person: PersonRow;
  /** Can be written to now: an address or a public profile. */
  reachable: boolean;
  /** They would not decide on this job themselves, but can point to who does. */
  wayIn: boolean;
}

/** Who to write to about this job: the contact the person chose or matching
 * picked, then the other picks in order. Null when nobody listed is tied to the
 * job, so a stranger is never offered as the one to write to. */
export function contactFor(
  detail: Pick<CompanyDetail, "primary_contact" | "people">,
): ContactChoice | null {
  const picks = (detail.people ?? [])
    .filter((person) => person.contact_rank != null)
    .sort((a, b) => (a.contact_rank ?? 0) - (b.contact_rank ?? 0));
  const order = [detail.primary_contact, ...picks].filter((each) => each != null);
  const person = order.find(reachableRow) ?? order[0];
  if (!person) return null;
  return {
    person,
    reachable: reachableRow(person),
    wayIn: person.id !== detail.primary_contact?.id && Boolean(person.contact_fallback),
  };
}

/** The people worth showing first: those picked for the job, in order. */
export function byPick<T extends { contact_rank?: number | null }>(people: T[]): T[] {
  const rank = (each: T) => each.contact_rank ?? Number.MAX_SAFE_INTEGER;
  return [...people].sort((a, b) => rank(a) - rank(b));
}
