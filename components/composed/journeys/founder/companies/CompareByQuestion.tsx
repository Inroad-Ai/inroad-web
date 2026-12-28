import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import type { CompareRow } from "@/lib/founder/companies";
import { companyKey, domainOf } from "@/lib/founder/customers";
import type { Lead } from "@/lib/founder/leads";

/** The comparison on a phone: the companies, then a card for each question with every answer
 * under it, so answers are read against each other without sliding a table sideways. */
export function CompareByQuestion({
  leads,
  rows,
  winner,
  typeName,
  hrefOf,
}: {
  leads: Lead[];
  rows: CompareRow[];
  /** The place of the company to write to first. */
  winner: number;
  typeName: (id: string) => string;
  hrefOf: (lead: Lead) => string;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:hidden">
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {leads.map((lead, place) => (
          <li key={companyKey(lead.customer)} className="flex items-center gap-3 p-4">
            <CompanyLogo logoUrl={null} seed={domainOf(lead.customer)} size="sm" />
            <div className="min-w-0 flex-1">
              <TextLink href={hrefOf(lead)}>{lead.customer.name}</TextLink>
              <p className="text-xs text-ink-muted">{typeName(lead.customer.customer_type)}</p>
            </div>
            {place === winner ? <Badge tone="teal">Start here</Badge> : null}
          </li>
        ))}
      </ul>
      {rows.map((row) => (
        <section
          key={row.question}
          aria-label={row.question}
          className="rounded-card border border-line bg-surface p-4"
        >
          <h3 className="text-sm font-sans-semibold text-ink">{row.question}</h3>
          <dl className="mt-3 grid gap-3 text-sm">
            {row.answers.map((answer, place) => {
              const { customer } = leads[place];
              const best = row.best.includes(place);
              return (
                <div key={companyKey(customer)}>
                  <dt className="text-xs text-ink-muted">{customer.name}</dt>
                  <dd className={`mt-0.5 break-words text-ink ${best ? "font-sans-semibold" : ""}`}>
                    {best ? (
                      <span className="mr-1 text-success">
                        <Ic n="check" size="s" />
                        <span className="sr-only">Best answer:</span>
                      </span>
                    ) : null}
                    {answer}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
    </div>
  );
}
