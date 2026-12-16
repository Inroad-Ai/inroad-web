import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import type { FounderCustomer } from "@/lib/api-client/client";
import { customerStatus, firstSignal, type CustomerStatus } from "@/lib/founder/customers";

import { OutLink } from "./OutLink";

const KIND: Record<FounderCustomer["kind"], string> = {
  company: "Company",
  place: "Local place",
  community: "Community",
  person: "Person",
};

const TONE: Record<CustomerStatus, BadgeTone> = {
  Researched: "neutral",
  "Find buyer": "warning",
};

function domainOf(url: string | null | undefined, name: string): string {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : name;
  } catch {
    return name;
  }
}

/** Company, Signals, Buyer, Why now, Status: the design's columns for F-04. */
export function CustomersTable({
  customers,
  picked,
  onPick,
}: {
  customers: FounderCustomer[];
  picked: FounderCustomer | null;
  onPick: (customer: FounderCustomer) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="text-2xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="w-1/5 px-3 py-2 font-sans-medium">Company</th>
            <th className="w-1/4 px-3 py-2 font-sans-medium">Signals</th>
            <th className="w-1/6 px-3 py-2 font-sans-medium">Buyer</th>
            <th className="w-1/4 px-3 py-2 font-sans-medium">Why now</th>
            <th className="w-1/6 px-3 py-2 font-sans-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {customers.map((customer) => {
            const { person } = customer.contact;
            const signal = firstSignal(customer);
            const status = customerStatus(customer);
            const active = customer === picked;
            return (
              <tr key={customer.rank} className={active ? "bg-surface-raised" : ""}>
                <td className="px-3 py-3 align-top">
                  <div className="flex items-start gap-2.5">
                    <CompanyLogo
                      logoUrl={null}
                      seed={domainOf(customer.url, customer.name)}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <span className="break-words font-sans-semibold text-ink">
                        <OutLink href={customer.url}>{customer.name}</OutLink>
                      </span>
                      <p className="mt-0.5 text-xs text-ink-muted">{KIND[customer.kind]}</p>
                    </div>
                  </div>
                </td>
                <td className="min-w-48 px-3 py-3 align-top text-ink-muted">
                  {signal ? <q className="line-clamp-3 break-words">{signal}</q> : "Not found"}
                </td>
                <td className="min-w-40 px-3 py-3 align-top">
                  {person ? (
                    <div className="flex items-start gap-2">
                      <Avatar name={person.name} size="xs" />
                      <div className="min-w-0">
                        <p className="text-ink">{person.name}</p>
                        {person.title ? (
                          <p className="text-xs text-ink-muted">{person.title}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <span className="text-ink-muted">Not found</span>
                  )}
                </td>
                <td className="min-w-56 px-3 py-3 align-top">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-label={`Why ${customer.name}: ${customer.why}`}
                    className="line-clamp-3 break-words text-left text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
                    onClick={() => onPick(customer)}
                  >
                    {customer.why}
                  </button>
                </td>
                <td className="px-3 py-3 align-top">
                  <Badge tone={TONE[status]} dot>
                    {status}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
