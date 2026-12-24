import type { MouseEvent } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { customerHref, domainOf, KIND_LABEL } from "@/lib/founder/customers";
import type { Lead } from "@/lib/founder/leads";

import { LeadStatus } from "./LeadStatus";

/** A short row per lead: company, buyer and status. Everything else opens in the panel. */
export function CustomersTable({
  runId,
  leads,
  picked,
  fresh = new Set(),
  onPick,
  narrow = false,
}: {
  runId: string;
  leads: Lead[];
  picked: Lead | null;
  /** Numbers of the leads the newest search found first. */
  fresh?: ReadonlySet<number>;
  onPick: (lead: Lead) => void;
  /** Beside the lead panel: the buyer is in the panel, and the status sits under the name. */
  narrow?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full text-left text-sm">
        <thead className="text-2xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="px-4 py-2 font-sans-medium">Company</th>
            {narrow ? null : (
              <>
                <th className="px-4 py-2 font-sans-medium">Buyer</th>
                <th className="px-4 py-2 font-sans-medium">Status</th>
              </>
            )}
            <th className="px-4 py-2 font-sans-medium">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {leads.map((lead) => {
            const { customer } = lead;
            const { person } = customer.contact;
            const active = picked?.customer.rank === customer.rank;
            return (
              <tr
                key={customer.rank}
                className={`cursor-pointer hover:bg-surface-raised ${active ? "bg-surface-raised" : ""}`}
                onClick={() => onPick(lead)}
              >
                <td className="px-4 py-3 align-middle">
                  <div className="flex items-center gap-3">
                    <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="sm" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        aria-expanded={active}
                        className="break-words text-left font-sans-semibold text-ink underline-offset-4 hover:underline"
                        onClick={(event) => {
                          event.stopPropagation();
                          onPick(lead);
                        }}
                      >
                        {customer.name}
                      </button>
                      <p className="flex items-center gap-2 text-xs text-ink-muted">
                        {KIND_LABEL[customer.kind]}
                        {fresh.has(customer.rank) ? <Badge tone="teal">New</Badge> : null}
                      </p>
                      {narrow ? (
                        <div className="mt-1">
                          <LeadStatus lead={lead} />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </td>
                {narrow ? null : (
                  <>
                    <td className="px-4 py-3 align-middle">
                      {person ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={person.name} size="xs" />
                          <div className="min-w-0">
                            <p className="text-ink">{person.name}</p>
                            {person.title ? (
                              <p className="truncate text-xs text-ink-muted">{person.title}</p>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <span className="text-ink-muted">Not found</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle">
                      <LeadStatus lead={lead} />
                    </td>
                  </>
                )}
                <td className="px-4 py-3 text-right align-middle">
                  <Button
                    href={customerHref(runId, customer.rank)}
                    variant="quiet"
                    size="xs"
                    aria-label={`Open ${customer.name} in a full page`}
                    onClick={(event: MouseEvent) => event.stopPropagation()}
                  >
                    Open
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
