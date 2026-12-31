"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { useNeverContact } from "@/lib/data/do-not-contact";
import type { ProductRef } from "@/lib/data/founder";
import { customerHref, domainOf } from "@/lib/founder/customers";
import { headlineOf, logoOf } from "@/lib/founder/facts";
import { placeOfRow, type PersonRow } from "@/lib/founder/people";

import { NextStepButton } from "../shared/NextStepButton";
import { SocialLinks } from "../shared/SocialLinks";
import { OutLink } from "./OutLink";

const PERSON = { key: "person", label: "Person" };
const COMPANY = { key: "company", label: "Company", plain: true };
const PLACE = { key: "place", label: "Location", plain: true };
const EMAIL = { key: "email", label: "Email", plain: true };
const NEXT = { key: "next", label: "Next step", plain: true };

function Who({ row }: { row: PersonRow }) {
  const { person, first, others } = row;
  const headline = headlineOf(person);
  return (
    <div className="flex items-start gap-3">
      <Avatar name={person.name} src={person.photo_url} size="md" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 font-sans-semibold text-ink">
          <OutLink href={person.source_url}>{person.name}</OutLink>
          <SocialLinks links={person.links} name={person.name} />
          {first && others > 0 ? <Badge tone="teal">Write to first</Badge> : null}
        </p>
        {person.title ? <p className="text-sm text-ink">{person.title}</p> : null}
        {headline ? (
          <p className="line-clamp-2 max-w-md text-xs text-ink-muted">{headline}</p>
        ) : null}
      </div>
    </div>
  );
}

function Address({ email }: { email: string | null }) {
  const never = useNeverContact();
  if (!email) return <span className="whitespace-nowrap text-ink-muted">Not found yet</span>;
  if (never.blocked(email)) {
    return <span className="break-all text-ink">{email} (never contact)</span>;
  }
  return (
    <a href={`mailto:${email}`} className="break-all text-ink underline underline-offset-4">
      {email}
    </a>
  );
}

/** Everyone found: who, at which company, where, how to reach them and the next step. The
 * people of one company follow each other, the one to write to first at the top. */
export function BuyersTable({
  target,
  runId,
  listRunId = runId,
  rows,
}: {
  target: ProductRef;
  /** The run the links name. */
  runId: string;
  /** The run whose read made the list, for writing to one. */
  listRunId?: string;
  rows: PersonRow[];
}) {
  const router = useRouter();
  // An address to write to is what makes this column worth its place.
  const anyEmail = rows.some((row) => row.email);
  const columns = [PERSON, COMPANY, PLACE, ...(anyEmail ? [EMAIL] : []), NEXT];
  return (
    <DataTable
      columns={columns}
      rows={rows.map((row) => {
        const { customer, contact } = row.lead;
        return {
          id: row.id,
          onOpen: () =>
            router.push(
              contact && row.first
                ? `/contacts/${contact.person_id}`
                : customerHref(runId, customer.rank),
              { scroll: false },
            ),
          cells: {
            person: <Who row={row} />,
            company: (
              <div className="flex items-center gap-2">
                <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="xs" />
                <Link
                  href={customerHref(runId, customer.rank)}
                  scroll={false}
                  className="text-ink underline underline-offset-4"
                >
                  {customer.name}
                </Link>
              </div>
            ),
            place: placeOfRow(row) ?? <span className="text-ink-muted">Not found</span>,
            email: <Address email={row.email} />,
            next: row.first ? (
              <NextStepButton
                target={target}
                runId={listRunId}
                customer={customer}
                contact={contact}
              />
            ) : (
              <span className="text-xs text-ink-muted">Second choice here</span>
            ),
          },
        };
      })}
    />
  );
}
