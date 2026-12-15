import type { FounderCustomer } from "@/lib/api-client/client";
import { waysToReach } from "@/lib/founder/customers";

import { OutLink } from "./OutLink";

const KIND: Record<FounderCustomer["kind"], string> = {
  company: "Company",
  place: "Local place",
  community: "Community",
  person: "Person",
};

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
      <table className="w-full text-left text-sm">
        <thead className="text-2xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="px-4 py-2 font-sans-medium">Customer</th>
            <th className="px-4 py-2 font-sans-medium">Why they fit</th>
            <th className="px-4 py-2 font-sans-medium">Contact</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {customers.map((customer) => {
            const { person } = customer.contact;
            const best = waysToReach(customer)[0];
            return (
              <tr key={customer.rank} className={customer === picked ? "bg-surface-raised" : ""}>
                <td className="px-4 py-3 align-top">
                  <span className="font-sans-semibold text-ink">
                    <OutLink href={customer.url}>{customer.name}</OutLink>
                  </span>
                  <p className="mt-1 text-xs text-ink-muted">{KIND[customer.kind]}</p>
                </td>
                <td className="min-w-56 px-4 py-3 align-top text-ink-muted">
                  <p>{customer.why}</p>
                  <button
                    type="button"
                    aria-pressed={customer === picked}
                    aria-label={`See the proof for ${customer.name}`}
                    className="mt-1 text-xs text-ink underline underline-offset-4"
                    onClick={() => onPick(customer)}
                  >
                    See the proof
                  </button>
                </td>
                <td className="px-4 py-3 align-top">
                  {person ? (
                    <>
                      <p className="text-ink">{person.name}</p>
                      {person.title ? (
                        <p className="text-xs text-ink-muted">{person.title}</p>
                      ) : null}
                    </>
                  ) : null}
                  {best ? (
                    <p className="break-words text-xs text-ink-muted">{best.text}</p>
                  ) : person ? null : (
                    <span className="text-ink-muted">Not found</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
