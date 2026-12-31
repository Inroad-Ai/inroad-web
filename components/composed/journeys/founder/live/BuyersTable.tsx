"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { useNeverContact } from "@/lib/data/do-not-contact";
import { useFounderContacts } from "@/lib/data/founder-outreach";
import { customerHref, domainOf, waysToReach } from "@/lib/founder/customers";
import { leadsFrom } from "@/lib/founder/leads";

import { OutLink } from "./OutLink";
import { WriteMessage } from "./WriteMessage";

const COLUMNS = [
  { key: "person", label: "Person" },
  { key: "company", label: "Company", plain: true },
  { key: "way", label: "Best way", plain: true },
  { key: "where", label: "Where it is", plain: true },
];

/** Every named buyer from the latest search: who, at which company, how to reach them, and
 * Write. People with a way to reach them come first. */
export function BuyersTable({
  target,
  runId,
  listRunId = runId,
  customers,
}: {
  target: ProductRef;
  /** The run the links name. */
  runId: string;
  /** The run whose read made `customers`, for writing to one. */
  listRunId?: string;
  customers: FounderCustomer[];
}) {
  const router = useRouter();
  const never = useNeverContact();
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

  const rows = people.flatMap(({ customer, contact }) => {
    const person = customer.contact.person;
    if (!person) return [];
    const typed = contact?.email?.trim();
    const best = typed ? null : waysToReach(customer)[0];
    return [
      {
        id: String(customer.rank),
        onOpen: () =>
          router.push(
            contact ? `/contacts/${contact.person_id}` : customerHref(runId, customer.rank),
            { scroll: false },
          ),
        cells: {
          person: (
            <div className="flex items-center gap-3">
              <Avatar name={person.name} size="sm" />
              <div className="min-w-0">
                <p className="font-sans-semibold text-ink">
                  <OutLink href={person.source_url}>{person.name}</OutLink>
                </p>
                {person.title ? <p className="text-xs text-ink-muted">{person.title}</p> : null}
              </div>
            </div>
          ),
          company: (
            <div className="flex items-center gap-2">
              <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="xs" />
              <Link
                href={customerHref(runId, customer.rank)}
                className="text-ink underline underline-offset-4"
              >
                {customer.name}
              </Link>
            </div>
          ),
          way: typed ? (
            <span className="break-all text-ink">{typed}</span>
          ) : best?.href.startsWith("mailto:") && never.blocked(best.text) ? (
            <span className="break-all text-ink">{best.text} (never contact)</span>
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
              {best.note ? <span className="block text-xs text-ink-muted">{best.note}</span> : null}
            </>
          ) : (
            <span className="whitespace-nowrap text-ink-muted">No contact yet</span>
          ),
          where: <WriteMessage target={target} runId={listRunId} customer={customer} compact />,
        },
      },
    ];
  });

  return <DataTable columns={COLUMNS} rows={rows} />;
}
