"use client";

import Link from "next/link";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { customerHref, domainOf, waysToReach } from "@/lib/founder/customers";
import { leadsFrom } from "@/lib/founder/leads";

import { OutLink } from "./OutLink";
import { WriteMessage } from "./WriteMessage";

/** Every named buyer from the latest search: who, at which company, how to reach them, and
 * Write. People with a way to reach them come first. */
export function BuyersTable({
  target,
  runId,
  customers,
}: {
  target: ProductRef;
  runId: string;
  customers: FounderCustomer[];
}) {
  const contacts = useFounderContacts(target.goalId);
  const named = customers.filter((customer) => customer.contact.person);
  const people = leadsFrom(
    named,
    contacts.status === "ready" ? contacts.data : [],
    target.productId,
  );

  if (people.length === 0) {
    return (
      <EmptyBlock title="No buyers named yet">
        The latest search did not name a person at any lead.{" "}
        <TextLink href="/companies">See your leads</TextLink>
      </EmptyBlock>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full text-left text-sm">
        <thead className="text-2xs uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="px-4 py-2 font-sans-medium">Person</th>
            <th className="px-4 py-2 font-sans-medium">Company</th>
            <th className="px-4 py-2 font-sans-medium">How to reach</th>
            <th className="px-4 py-2 font-sans-medium">
              <span className="sr-only">Message</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {people.map(({ customer, contact }) => {
            const person = customer.contact.person;
            if (!person) return null;
            const typed = contact?.email?.trim();
            const best = typed ? null : waysToReach(customer)[0];
            return (
              <tr key={customer.rank}>
                <td className="px-4 py-3 align-middle">
                  <div className="flex items-center gap-3">
                    <Avatar name={person.name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-sans-semibold text-ink">
                        <OutLink href={person.source_url}>{person.name}</OutLink>
                      </p>
                      {person.title ? (
                        <p className="text-xs text-ink-muted">{person.title}</p>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 align-middle">
                  <div className="flex items-center gap-2">
                    <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="xs" />
                    <Link
                      href={customerHref(runId, customer.rank)}
                      className="text-ink underline underline-offset-4"
                    >
                      {customer.name}
                    </Link>
                  </div>
                </td>
                <td className="max-w-64 px-4 py-3 align-middle">
                  {typed ? (
                    <span className="break-all text-ink">{typed}</span>
                  ) : best ? (
                    <>
                      <a
                        href={best.href}
                        className={`text-ink underline underline-offset-4 ${best.href.startsWith("mailto:") ? "break-all" : "whitespace-nowrap"}`}
                        {...(best.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {best.text}
                      </a>
                      {best.note ? (
                        <span className="block text-xs text-ink-muted">{best.note}</span>
                      ) : null}
                    </>
                  ) : (
                    <span className="whitespace-nowrap text-ink-muted">No contact yet</span>
                  )}
                </td>
                <td className="px-4 py-3 align-middle">
                  <WriteMessage target={target} runId={runId} customer={customer} compact />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
