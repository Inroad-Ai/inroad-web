"use client";

import { NoWayYet } from "@/components/composed/journeys/people/NoWayYet";
import { findEmailFor } from "@/lib/data/people";
import type { ContactChoice } from "@/lib/outreach/contact-choice";

/** One line on who a note would go to and why them, or that nobody fits. */
export function WhoToWriteTo({
  contact,
  company,
  others,
}: {
  contact: ContactChoice | null;
  company: string;
  /** People are listed here, but none is tied to this job. */
  others: boolean;
}) {
  if (!contact) {
    return others ? (
      <p className="text-xs text-ink-muted">Nobody we found here is tied to this job.</p>
    ) : null;
  }
  const { person, reachable, wayIn } = contact;
  const who = [person.name, person.title].filter(Boolean).join(", ");
  return (
    <div className="grid gap-1 text-xs text-ink-muted">
      <p className="line-clamp-2">
        <span className="font-sans-semibold text-ink">{who}.</span>{" "}
        {wayIn
          ? "They may not hire for this job, but can point you to who does."
          : person.contact_reason}
      </p>
      {reachable ? null : (
        <NoWayYet name={person.name} company={company} look={() => findEmailFor(person.id)} />
      )}
    </div>
  );
}
