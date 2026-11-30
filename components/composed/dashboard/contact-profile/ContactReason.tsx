import Link from "next/link";

import { otherPicks } from "@/lib/contacts";
import type { CompanyDetail, PersonDetail } from "@/lib/types";

import { AbsenceNotice } from "../company-report/AbsenceNotice";
import { OutcomeBadge } from "../people/OutcomeBadge";

/** Why this person was picked, and who else was in the running, in rank order. */
export function ContactReason({
  detail,
  company,
}: {
  detail: PersonDetail;
  company: CompanyDetail | null;
}) {
  const alternatives = company ? otherPicks(company.people, detail.id) : [];
  if (!detail.contact_reason && !company) return null;

  return (
    <div className="flex flex-col gap-4">
      {detail.contact_reason ? (
        <div>
          <p className="utility-label text-ink-faint">Why this person</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">{detail.contact_reason}</p>
        </div>
      ) : null}
      {company ? (
        <div>
          <p className="utility-label text-ink-faint">Other people to try</p>
          {alternatives.length > 0 ? (
            <ol className="mt-1.5 flex flex-col gap-2">
              {alternatives.map((person) => (
                <li key={person.id} className="text-sm">
                  <Link href={`/contacts/${person.id}`} className="font-sans-semibold text-ink">
                    {person.name}
                  </Link>{" "}
                  <span className="text-ink-muted">{person.title ?? "Title not listed"}</span>{" "}
                  <OutcomeBadge outcome={person.outcome} />
                  {person.contact_reason ? (
                    <span className="block text-xs text-ink-faint">{person.contact_reason}</span>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <AbsenceNotice
              className="mt-1.5"
              status={company.people.length <= 1 ? company.people_status : null}
              fallback="Nobody else was picked for this company."
            />
          )}
        </div>
      ) : null}
    </div>
  );
}
