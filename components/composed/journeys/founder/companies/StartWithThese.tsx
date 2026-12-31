import type { ProductRef } from "@/lib/data/founder";
import type { CompanyLead } from "@/lib/founder/companies";
import { companyKey } from "@/lib/founder/customers";

import { CompanyCard } from "../shared/CompanyCard";
import { NextStepButton } from "../shared/NextStepButton";

/** The few companies most likely to buy, above the full list and each with its next step. */
export function StartWithThese({
  target,
  runId,
  leads,
  hrefOf,
}: {
  target: ProductRef;
  /** The run whose read made the list (`listRunId`). */
  runId: string;
  leads: CompanyLead[];
  hrefOf: (lead: CompanyLead) => string;
}) {
  if (!leads.length) return null;
  return (
    <section aria-labelledby="start-with" className="mb-6">
      <h2 id="start-with" className="text-lg font-sans-semibold text-ink">
        Most likely to buy
      </h2>
      <p className="mb-3 text-sm text-ink-muted">
        The closest matches with somebody to write to. Start here.
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {leads.map((lead, index) => (
          <li
            key={companyKey(lead.customer)}
            className="min-w-0 animate-fade-up md:max-xl:last:odd:col-span-2"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <CompanyCard
              customer={lead.customer}
              href={hrefOf(lead)}
              highlight
              action={
                <NextStepButton
                  target={target}
                  runId={runId}
                  customer={lead.customer}
                  contact={lead.contact}
                  main
                />
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
