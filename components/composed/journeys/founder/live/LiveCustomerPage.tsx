"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { EmptyBlock } from "@/components/composed/screen/Screen";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Drawer } from "@/components/ui/Drawer";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderCustomer } from "@/lib/api-client/client";
import { usesCompetitors, type CompetitorUse } from "@/lib/founder/competitors";
import {
  domainOf,
  findCustomer,
  foundThrough,
  KIND_LABEL,
  positionOf,
  routeLabel,
  typeNamer,
  waysToReach,
  webLink,
  whatsAppLink,
} from "@/lib/founder/customers";
import { isChecking, liveCustomerHref } from "@/lib/founder/live";
import { contactFor, statusLabel } from "@/lib/founder/outreach";
import { useNeverContact } from "@/lib/data/do-not-contact";
import { useFounderContacts } from "@/lib/data/founder-outreach";

import { CheckingRow } from "./CheckingRow";
import { NotAFitCompany } from "./NotAFitCompany";
import { OutLink } from "./OutLink";
import { WriteMessage } from "./WriteMessage";
import { SearchGate, type FinishedSearch } from "./SearchGate";

function Heading({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 text-sm font-sans-semibold text-ink">{children}</h3>;
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 py-2 text-sm">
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
          <li key={index} className="rounded-card border border-line p-3 text-sm">
            <blockquote className="break-words text-ink">{item.quote}</blockquote>
            <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              {link ? (
                <TextLink href={link} external>
                  Open the page
                </TextLink>
              ) : null}
              {item.date ? <span>{item.date}</span> : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function Facts({ customer }: { customer: FounderCustomer }) {
  const ways = waysToReach(customer);
  const phone = ways.find((way) => way.href.startsWith("tel:"));
  const link = webLink(customer.contact.link);
  const found = foundThrough(customer);
  return (
    <dl className="divide-y divide-line">
      {customer.address ? <Line label="Address">{customer.address}</Line> : null}
      {phone ? (
        <Line label="Phone">
          <a href={phone.href} className="underline underline-offset-4">
            {phone.text}
          </a>
          {whatsAppLink(phone.text) ? (
            <span className="ml-3">
              <TextLink href={whatsAppLink(phone.text)!} external>
                WhatsApp
              </TextLink>
            </span>
          ) : null}
        </Line>
      ) : null}
      <Line label="Best way in">
        {link ? (
          <TextLink href={link} external>
            {routeLabel(customer.contact.route)}
          </TextLink>
        ) : (
          routeLabel(customer.contact.route)
        )}
      </Line>
      <Line label="How we found it">{found.length ? found.join(", ") : "Not recorded."}</Line>
    </dl>
  );
}

function People({ customer }: { customer: FounderCustomer }) {
  const { person } = customer.contact;
  const never = useNeverContact();
  const email = waysToReach(customer).find((way) => way.href.startsWith("mailto:"));
  if (!person && !email) return <p className="text-sm text-ink-muted">Nobody found yet</p>;
  return (
    <div className="grid gap-2 text-sm">
      {person ? (
        <span className="flex items-start gap-2">
          <Avatar name={person.name} size="xs" />
          <span>
            <OutLink href={person.source_url}>{person.name}</OutLink>
            {person.title ? <span className="block text-ink-muted">{person.title}</span> : null}
          </span>
        </span>
      ) : null}
      {email ? (
        <p>
          {never.blocked(customer.contact.email?.value) ? (
            <span className="break-all">{email.text} (never contact)</span>
          ) : (
            <a href={email.href} className="break-all underline underline-offset-4">
              {email.text}
            </a>
          )}
          {email.note ? <span className="ml-2 text-xs text-ink-muted">{email.note}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

function Competitors({ uses }: { uses: CompetitorUse[] }) {
  if (uses.length === 0) {
    return <p className="text-sm text-ink-muted">Not on the customer pages we read.</p>;
  }
  return (
    <ul className="grid gap-3">
      {uses.map((use) => (
        <li
          key={`${use.competitor.website}-${use.proofUrl}`}
          className="rounded-card border border-line p-3 text-sm"
        >
          <p className="font-sans-semibold text-ink">
            Listed as a customer of {use.competitor.name}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            <OutLink href={use.competitor.website}>
              {use.competitor.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </OutLink>
          </p>
          <blockquote className="mt-2 break-words text-ink">{use.quote}</blockquote>
          <p className="mt-2 text-xs">
            <OutLink href={use.proofUrl}>See the page</OutLink>
          </p>
        </li>
      ))}
    </ul>
  );
}

function Replaced() {
  return (
    <div className="p-5">
      <EmptyBlock
        title="Your list changed after a newer search."
        action={
          <Button href="/companies" size="sm" variant="quiet">
            Back to companies
          </Button>
        }
      >
        Open the company again from your Companies page.
      </EmptyBlock>
    </div>
  );
}

export function CustomerView({
  target,
  run,
  product,
  moving,
  listRunId,
  rank,
}: FinishedSearch & { rank: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const contacts = useFounderContacts(target.goalId);
  const customer = findCustomer(run, rank, params.get("run"), params.get("company"));
  if (customer === "replaced") return <Replaced />;

  const { place, total, previous, next } = positionOf(run, customer);
  const typeName = typeNamer(product.customer_types)(customer.customer_type);
  const site = webLink(customer.url);
  const uses = usesCompetitors(customer, run.competitors ?? []);
  const contact =
    contacts.status === "ready" ? contactFor(contacts.data, target.productId, customer) : null;
  const open = (to: FounderCustomer) =>
    router.push(liveCustomerHref(run, to, moving), { scroll: false });

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start gap-3 border-b border-line p-5">
        <CompanyLogo logoUrl={null} seed={domainOf(customer)} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-sans-semibold text-ink">{customer.name}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <Badge>{KIND_LABEL[customer.kind]}</Badge>
            <span>{typeName}</span>
            <span>
              #{place} of {total}
            </span>
            {site ? (
              <TextLink href={site} external>
                {domainOf(customer)}
              </TextLink>
            ) : null}
          </p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => router.push("/companies", { scroll: false })}
        >
          Close
        </Button>
      </header>

      <div className="grid flex-1 auto-rows-max content-start gap-6 overflow-y-auto p-5">
        {isChecking(customer) ? (
          <CheckingRow customer={customer} />
        ) : (
          <>
            <Panel
              tone="accent"
              title="Why now"
              action={
                contact && contact.status !== "none" ? (
                  <Badge>{statusLabel(contact.status)}</Badge>
                ) : undefined
              }
            >
              <p className="text-sm text-ink">{customer.why || "No reason read yet"}</p>
            </Panel>
            <section>
              <Heading>What they said</Heading>
              <Proof customer={customer} />
            </section>
            <section>
              <Heading>Facts</Heading>
              <Facts customer={customer} />
            </section>
            <section>
              <Heading>People</Heading>
              <People customer={customer} />
            </section>
            <section>
              <Heading>Competitors</Heading>
              <Competitors uses={uses} />
            </section>
          </>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
        {isChecking(customer) ? null : (
          <>
            <WriteMessage target={target} runId={listRunId} customer={customer} />
            <NotAFitCompany
              key={customer.name}
              target={target}
              name={customer.name}
              onDone={() => router.push("/companies", { scroll: false })}
            />
          </>
        )}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="quiet"
            disabled={!previous}
            onClick={() => previous && open(previous)}
          >
            Previous
          </Button>
          <Button size="sm" variant="quiet" disabled={!next} onClick={() => next && open(next)}>
            Next
          </Button>
        </div>
      </footer>
    </div>
  );
}

export function LiveCustomerPage({ rank }: { rank: string }) {
  const router = useRouter();
  return (
    <Drawer
      open
      side="right"
      wide
      label="Company"
      onClose={() => router.push("/companies", { scroll: false })}
    >
      <SearchGate title="Companies" whileRunning>
        {(search) => <CustomerView key={search.run.run_id} {...search} rank={rank} />}
      </SearchGate>
    </Drawer>
  );
}
