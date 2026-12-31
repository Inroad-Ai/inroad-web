import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/TextLink";
import type { FounderContact, FounderCustomer } from "@/lib/api-client/client";
import { useNeverContact } from "@/lib/data/do-not-contact";
import type { CompetitorUse } from "@/lib/founder/competitors";
import {
  foundThrough,
  listDate,
  routeLabel,
  waysToReach,
  webLink,
  whatsAppLink,
} from "@/lib/founder/customers";
import { headlineOf, peopleOf, placeOf } from "@/lib/founder/facts";
import { sizeBand, sizeText } from "@/lib/founder/size";

import { OutLink } from "../live/OutLink";
import { FundingNote } from "../shared/FundingNote";
import { SocialLinks } from "../shared/SocialLinks";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-sans-semibold text-ink">{title}</h3>
      {children}
    </section>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 py-2 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  );
}

/** A fact their website does not say, with a way to look for it. */
function NotOnSite({ customer }: { customer: FounderCustomer }) {
  const site = webLink(customer.url);
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-ink-muted">
      Not on their website
      {site ? (
        <TextLink href={site} external>
          Open it
        </TextLink>
      ) : null}
    </span>
  );
}

export function Quotes({ customer }: { customer: FounderCustomer }) {
  if (customer.proof.length === 0) {
    return <p className="text-sm text-ink-muted">No exact words were found for this one.</p>;
  }
  return (
    <ol className="divide-y divide-line">
      {customer.proof.map((item, index) => {
        const link = webLink(item.url);
        return (
          <li key={index} className="flex gap-3 py-2 text-sm first:pt-0">
            <span className="h-fit shrink-0 rounded-chip bg-accent-subtle px-1.5 text-xs font-sans-semibold text-accent-hover">
              {index + 1}
            </span>
            <div className="min-w-0">
              <blockquote className="break-words text-ink">{item.quote}</blockquote>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                {link ? (
                  <TextLink href={link} external>
                    Open the page
                  </TextLink>
                ) : null}
                {item.date ? <span>{listDate(item.date) ?? item.date}</span> : null}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Facts({ customer, campaign }: { customer: FounderCustomer; campaign: string }) {
  const phone = waysToReach(customer).find((way) => way.href.startsWith("tel:"));
  const link = webLink(customer.contact.link);
  const { facts } = customer;
  const place = placeOf(customer);
  const found = foundThrough(customer);
  const whatsApp = phone ? whatsAppLink(phone.text) : null;
  return (
    <dl className="divide-y divide-line">
      <Line label="Campaign">{campaign}</Line>
      <Line label="Location">{place ?? <NotOnSite customer={customer} />}</Line>
      {facts?.industry ? <Line label="Industry">{facts.industry}</Line> : null}
      <Line label="Size">
        {sizeBand(customer.staff) === "unknown" ? (
          <NotOnSite customer={customer} />
        ) : (
          sizeText(customer.staff)
        )}
      </Line>
      {facts?.founded ? <Line label="Founded">{facts.founded}</Line> : null}
      {customer.funding ? (
        <Line label="Funding">
          <FundingNote customer={customer} />
        </Line>
      ) : null}
      {customer.tags?.length ? <Line label="Tags">{customer.tags.join(", ")}</Line> : null}
      {phone ? (
        <Line label="Phone">
          <a href={phone.href} className="underline underline-offset-4">
            {phone.text}
          </a>
          {whatsApp ? (
            <span className="ml-3">
              <TextLink href={whatsApp} external>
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
      {found.length ? <Line label="How we found it">{found.join(", ")}</Line> : null}
    </dl>
  );
}

function Email({ customer }: { customer: FounderCustomer }) {
  const never = useNeverContact();
  const email = waysToReach(customer).find((way) => way.href.startsWith("mailto:"));
  if (!email) return null;
  return (
    <p className="flex flex-wrap items-center gap-2">
      {never.blocked(customer.contact.email?.value) ? (
        <span className="break-all">{email.text} (never contact)</span>
      ) : (
        <a href={email.href} className="break-all underline underline-offset-4">
          {email.text}
        </a>
      )}
      {email.note ? (
        <Badge tone={email.note === "Verified" ? "success" : "warning"}>{email.note}</Badge>
      ) : null}
    </p>
  );
}

/** Everyone found at the company. The first is the one to write to. */
export function People({ customer }: { customer: FounderCustomer }) {
  const people = peopleOf(customer);
  const site = webLink(customer.url);
  if (!people.length) {
    return (
      <div className="text-sm text-ink-muted">
        <Email customer={customer} />
        <p className="flex flex-wrap items-center gap-x-2">
          Nobody is named on their website.
          {site ? (
            <TextLink href={site} external>
              Look for a team page
            </TextLink>
          ) : null}
        </p>
      </div>
    );
  }
  return (
    <ul className="grid gap-4">
      {people.map((person, index) => (
        <li key={person.name} className="flex items-start gap-3 text-sm">
          <Avatar name={person.name} src={person.photo_url} size={index === 0 ? "md" : "sm"} />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 font-sans-semibold text-ink">
              <OutLink href={person.source_url}>{person.name}</OutLink>
              {index === 0 && people.length > 1 ? <Badge tone="teal">Write to first</Badge> : null}
            </p>
            {person.title ? <p className="text-ink-muted">{person.title}</p> : null}
            {headlineOf(person) ? (
              <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{headlineOf(person)}</p>
            ) : null}
            {index === 0 && customer.contact.person ? (
              <Email customer={customer} />
            ) : person.email ? (
              <a href={`mailto:${person.email}`} className="break-all underline underline-offset-4">
                {person.email}
              </a>
            ) : null}
            <SocialLinks links={person.links} name={person.name} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Competitors({ uses }: { uses: CompetitorUse[] }) {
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

/** Only what has a real date: when it was found and what happened to the message. */
export function History({
  customer,
  contact,
}: {
  customer: FounderCustomer;
  contact: FounderContact | null;
}) {
  const events = [
    { at: customer.found_at, text: "Found by the search" },
    { at: contact?.sent_at, text: "Email sent" },
    { at: contact?.contacted_at, text: "Marked as contacted" },
    { at: contact?.scheduled_for, text: "Set to send" },
  ].flatMap((event) => {
    const day = listDate(event.at);
    return day ? [{ text: event.text, day }] : [];
  });
  if (events.length === 0) return null;
  return (
    <Section title="What happened">
      <ol className="grid gap-2 border-l-2 border-line pl-3 text-sm">
        {events.map((event) => (
          <li key={event.text}>
            <p className="text-ink">{event.text}</p>
            <p className="text-xs text-ink-muted">{event.day}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
