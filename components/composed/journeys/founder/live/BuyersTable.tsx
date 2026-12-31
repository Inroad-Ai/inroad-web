"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { DataTable } from "@/components/ui/DataTable";
import { TextLink } from "@/components/ui/TextLink";
import { useNeverContact } from "@/lib/data/do-not-contact";
import type { ProductRef } from "@/lib/data/founder";
import { useEmailFinders } from "@/lib/data/use-email-rule";
import { customerHref, domainOf, webLink } from "@/lib/founder/customers";
import { headlineOf, logoOf } from "@/lib/founder/facts";
import { nextStep } from "@/lib/founder/next-step";
import { placeOfRow, type PersonRow } from "@/lib/founder/people";
import { wayIn } from "@/lib/founder/ways-in";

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

/** Their email, or another way in when nobody has it. The first person's way in is left to the
 * Next step button when it is the same one. */
function Address({ row, finder }: { row: PersonRow; finder: boolean | null }) {
  const never = useNeverContact();
  const { email, first, person, lead } = row;
  if (email) {
    return never.blocked(email) ? (
      <span className="break-all text-ink">{email} (never contact)</span>
    ) : (
      <a href={`mailto:${email}`} className="break-all text-ink underline underline-offset-4">
        {email}
      </a>
    );
  }
  const way = wayIn(person, lead.customer, finder);
  const next = nextStep(lead.customer, lead.contact, finder);
  const same = first && (way?.inside || (next.kind === "page" && next.href === way?.href));
  return (
    <div className="grid justify-items-start gap-0.5">
      <span className="whitespace-nowrap text-ink-muted">No email yet</span>
      {way && !same ? (
        <TextLink href={way.href} external={way.href.startsWith("http")}>
          {way.label}
        </TextLink>
      ) : null}
    </div>
  );
}

function Place({ row }: { row: PersonRow }) {
  const place = placeOfRow(row);
  const site = webLink(row.lead.customer.url);
  if (place) return place;
  return site ? (
    <span className="text-xs">
      <TextLink href={site} external>
        Not on their website
      </TextLink>
    </span>
  ) : null;
}

/** Everyone found: who, at which company, where, how to reach them and the next step. The
 * people of one company follow each other, the one to write to first at the top. */
export function BuyersTable({
  target,
  runId,
  listRunId = runId,
  rows,
  all = rows,
}: {
  target: ProductRef;
  /** The run the links name. */
  runId: string;
  /** The run whose read made the list, for writing to one. */
  listRunId?: string;
  rows: PersonRow[];
  /** The whole list when `rows` is one page of it, so the columns stay the same on every page. */
  all?: PersonRow[];
}) {
  const router = useRouter();
  const finders = useEmailFinders();
  const finder = finders === null ? null : finders.length > 0;
  // A column nobody has anything for is only empty space.
  const placed = all.some((row) => placeOfRow(row));
  const columns = [PERSON, COMPANY, ...(placed ? [PLACE] : []), EMAIL, NEXT];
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
            place: <Place row={row} />,
            email: <Address row={row} finder={finder} />,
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
