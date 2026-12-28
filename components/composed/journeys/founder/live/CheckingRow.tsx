/** A company a running search has found and not researched yet: its name, website and which
 * search found it. No reason, proof or Write button until it is checked. The parts are
 * separate so a table can put each in its own column. */

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Spinner } from "@/components/ui/Spinner";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { domainOf, KIND_LABEL, webLink } from "@/lib/founder/customers";
import { foundLine } from "@/lib/founder/live";

export function Checking() {
  return (
    <span className="flex items-center gap-2 whitespace-nowrap text-sm text-ink-muted">
      <Spinner />
      Checking...
    </span>
  );
}

export function CheckingCompany({ customer }: { customer: FounderCustomer }) {
  const site = webLink(customer.url);
  return (
    <div className="flex items-center gap-3">
      <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="sm" />
      <div className="min-w-0">
        <p className="break-words font-sans-semibold text-ink">{customer.name}</p>
        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          {KIND_LABEL[customer.kind]}
          {site ? (
            <TextLink href={site} external>
              {domainOf(customer)}
            </TextLink>
          ) : null}
        </p>
      </div>
    </div>
  );
}

export function CheckingFound({ customer }: { customer: FounderCustomer }) {
  const line = foundLine(customer);
  return line ? <p className="text-sm text-ink-muted">{line}</p> : null;
}

/** All of it together, for a list that is not a table. */
export function CheckingRow({ customer }: { customer: FounderCustomer }) {
  return (
    <div className="flex animate-fade-in flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-2">
        <CheckingCompany customer={customer} />
        <CheckingFound customer={customer} />
      </div>
      <Checking />
    </div>
  );
}
