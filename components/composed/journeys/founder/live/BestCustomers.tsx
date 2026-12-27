import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderRun } from "@/lib/api-client/client";
import { companyKey } from "@/lib/founder/customers";
import { bestCustomers } from "@/lib/founder/home";
import { isChecking, liveCustomerHref } from "@/lib/founder/live";

import { CheckingRow } from "./CheckingRow";

/** The top few customers of a run, each with its buyer and a way to open it. Also used while
 * a search runs, with what it has found so far. */
export function BestCustomers({
  run,
  count = 3,
  note,
  action,
}: {
  run: FounderRun;
  count?: number;
  /** A line under the heading, such as how far the search has got. */
  note?: string;
  action?: ReactNode;
}) {
  const top = bestCustomers(run.customers ?? [], count);
  if (top.length === 0) return null;
  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="text-base font-sans-semibold text-ink">Your best customers so far</h2>
        <div className="flex items-center gap-3">
          <TextLink href="/companies">See all {run.customers?.length ?? 0}</TextLink>
          {action}
        </div>
      </div>
      {note ? <p className="mb-2 text-sm text-ink-muted">{note}</p> : null}
      <ol className="divide-y divide-line rounded-md border border-line">
        {top.map((customer) => {
          const person = customer.contact.person;
          if (isChecking(customer)) {
            return (
              <li key={companyKey(customer)} className="p-4">
                <CheckingRow customer={customer} />
              </li>
            );
          }
          return (
            <li key={companyKey(customer)} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-sans-semibold text-ink">{customer.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{customer.why}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink">
                  {person ? (
                    <>
                      <Avatar name={person.name} size="xs" />
                      <span className="min-w-0">
                        {person.name}
                        {person.title ? (
                          <span className="text-ink-muted">, {person.title}</span>
                        ) : null}
                      </span>
                    </>
                  ) : (
                    <span className="text-ink-muted">Nobody found yet</span>
                  )}
                </p>
              </div>
              <Button
                href={liveCustomerHref(run, customer)}
                variant="quiet"
                size="sm"
                className="shrink-0"
              >
                Open
              </Button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
