"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { usesCompetitors, type CompetitorUse } from "@/lib/founder/competitors";
import {
  customerHref,
  findCustomer,
  foundThrough,
  KIND_LABEL,
  positionOf,
  routeLabel,
  typeNamer,
  waysToReach,
  webLink,
} from "@/lib/founder/customers";

import { OutLink } from "./OutLink";
import { WriteMessage } from "./WriteMessage";
import { SearchGate, type FinishedSearch } from "./SearchGate";

const NOT_FOUND = <span className="text-ink-faint">Not found</span>;

function domainOf(customer: FounderCustomer): string {
  try {
    return customer.url ? new URL(customer.url).hostname.replace(/^www\./, "") : customer.name;
  } catch {
    return customer.name;
  }
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 py-3 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  );
}

function Proof({ customer }: { customer: FounderCustomer }) {
  if (customer.proof.length === 0) {
    return <p className="text-sm text-ink-muted">No exact words were found for this one.</p>;
  }
  return (
    <ul className="grid gap-3">
      {customer.proof.map((item, index) => {
        const link = webLink(item.url);
        return (
          <li key={index}>
            <Card variant="nested" padding="sm">
              <blockquote className="break-words text-ink">{item.quote}</blockquote>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <Provenance kind="public" />
                {link ? (
                  <TextLink href={link} external>
                    Open the page
                  </TextLink>
                ) : null}
                {item.date ? <span>{item.date}</span> : null}
              </p>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

function Contact({ customer }: { customer: FounderCustomer }) {
  const { contact } = customer;
  const ways = waysToReach(customer);
  const email = ways.find((way) => way.href.startsWith("mailto:"));
  const phone = ways.find((way) => way.href.startsWith("tel:"));
  const link = webLink(contact.link);
  return (
    <dl className="divide-y divide-line">
      <Line label="Buyer">
        {contact.person ? (
          <span className="flex items-start gap-2">
            <Avatar name={contact.person.name} size="xs" />
            <span>
              <OutLink href={contact.person.source_url}>{contact.person.name}</OutLink>
              {contact.person.title ? (
                <span className="block text-ink-muted">{contact.person.title}</span>
              ) : null}
            </span>
          </span>
        ) : (
          NOT_FOUND
        )}
      </Line>
      <Line label="Email">
        {email ? (
          <>
            <a href={email.href} className="break-all underline underline-offset-4">
              {email.text}
            </a>
            {email.note ? <span className="ml-2 text-xs text-ink-muted">{email.note}</span> : null}
          </>
        ) : (
          NOT_FOUND
        )}
      </Line>
      <Line label="Link">
        {link ? (
          <TextLink href={link} external className="break-all">
            {routeLabel(contact.route)}
          </TextLink>
        ) : (
          NOT_FOUND
        )}
      </Line>
      <Line label="Best way in">{routeLabel(contact.route)}</Line>
      <Line label="Phone">
        {phone ? (
          <a href={phone.href} className="underline underline-offset-4">
            {phone.text}
          </a>
        ) : (
          NOT_FOUND
        )}
      </Line>
      <Line label="Address">{customer.address || NOT_FOUND}</Line>
    </dl>
  );
}

function Competitors({ uses }: { uses: CompetitorUse[] }) {
  return (
    <Card>
      <h2 className="font-serif text-xl text-ink">Competitors</h2>
      {uses.length > 0 ? (
        <ul className="mt-3 grid gap-3">
          {uses.map((use) => (
            <li key={`${use.competitor.website}-${use.proofUrl}`}>
              <Card variant="nested" padding="sm">
                <p className="font-sans-semibold text-ink">
                  Listed as a customer of {use.competitor.name}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  <OutLink href={use.competitor.website}>
                    {use.competitor.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </OutLink>
                </p>
                <blockquote className="mt-2 break-words text-sm text-ink">{use.quote}</blockquote>
                <p className="mt-2 text-xs">
                  <OutLink href={use.proofUrl}>See the page</OutLink>
                </p>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">Not on the customer pages we read.</p>
      )}
    </Card>
  );
}

function Replaced() {
  return (
    <EmptyBlock
      title="This list was replaced by a newer search."
      action={
        <Button href="/companies" size="sm" variant="quiet">
          Back to customers
        </Button>
      }
    >
      Open the company again from your Customers page.
    </EmptyBlock>
  );
}

export function CustomerView({ target, run, product, rank }: FinishedSearch & { rank: string }) {
  const runParam = useSearchParams().get("run");
  const customer = findCustomer(run, rank, runParam);
  if (customer === "replaced") return <Replaced />;

  const { place, total, previous, next } = positionOf(run, customer);
  const typeName = typeNamer(product.customer_types)(customer.customer_type);
  const site = webLink(customer.url);
  const found = foundThrough(customer);
  const uses = usesCompetitors(customer, run.competitors ?? []);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button href="/companies" size="sm" variant="ghost">
          Back to customers
        </Button>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="quiet"
            href={previous ? customerHref(run.run_id, previous.rank) : undefined}
            disabled={!previous}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="quiet"
            href={next ? customerHref(run.run_id, next.rank) : undefined}
            disabled={!next}
          >
            Next
          </Button>
        </div>
      </div>

      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="md" />
          <div className="min-w-0">
            <h1 className="break-words font-display text-title text-ink">{customer.name}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              <Badge>{KIND_LABEL[customer.kind]}</Badge>
              <span>{typeName}</span>
              <span aria-hidden>·</span>
              <span>
                #{place} of {total}
              </span>
              {site ? (
                <>
                  <span aria-hidden>·</span>
                  <TextLink href={site} external>
                    {domainOf(customer)}
                  </TextLink>
                </>
              ) : null}
            </p>
          </div>
        </div>
        <WriteMessage target={target} runId={run.run_id} customer={customer} />
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Card>
            <h2 className="font-serif text-xl text-ink">Why they could buy</h2>
            {customer.why ? <p className="mt-2 text-ink">{customer.why}</p> : null}
            <h3 className="mb-3 mt-5 text-xs uppercase tracking-wide text-ink-muted">Proof</h3>
            <Proof customer={customer} />
          </Card>
          <Competitors uses={uses} />
        </div>

        <aside className="grid h-fit content-start gap-6">
          <Card>
            <h2 className="font-serif text-xl text-ink">Who to contact</h2>
            <div className="mt-2">
              <Contact customer={customer} />
            </div>
          </Card>
          <Card>
            <h2 className="font-serif text-xl text-ink">How we found it</h2>
            {found.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {found.map((source) => (
                  <li key={source}>
                    <Badge>{source}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">Not recorded.</p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}

export function LiveCustomerPage({ rank }: { rank: string }) {
  return (
    <SearchGate title="Customers">
      {(search) => <CustomerView key={search.run.run_id} {...search} rank={rank} />}
    </SearchGate>
  );
}
