import { Provenance } from "@/components/ui/Provenance";
import type { FounderCustomer } from "@/lib/api-client/client";
import { foundThrough, waysToReach } from "@/lib/founder/customers";

import { OutLink } from "./OutLink";

export function CustomerDetails({ customer }: { customer: FounderCustomer }) {
  const { contact, proof } = customer;
  const ways = waysToReach(customer);
  const found = foundThrough(customer);
  return (
    <section className="rounded-md border border-line p-4">
      <h2 className="break-words font-sans-semibold text-ink">Why {customer.name}</h2>
      {customer.why ? <p className="mt-2 text-sm text-ink-muted">{customer.why}</p> : null}

      <h3 className="mt-4 text-xs uppercase tracking-wide text-ink-muted">Proof</h3>
      {proof.length > 0 ? (
        <ul className="mt-2 space-y-3 text-sm">
          {proof.map((item, index) => (
            <li key={index}>
              <blockquote className="break-words border-l-2 border-line-strong pl-3 text-ink">
                {item.quote}
              </blockquote>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <Provenance kind="public" />
                <OutLink href={item.url}>Open the page</OutLink>
                {item.date ? <span>{item.date}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-ink-muted">No exact words were found for this one.</p>
      )}

      <h3 className="mt-4 text-xs uppercase tracking-wide text-ink-muted">How to reach them</h3>
      {contact.person ? (
        <p className="mt-2 text-sm text-ink">
          <OutLink href={contact.person.source_url}>{contact.person.name}</OutLink>
          {contact.person.title ? `, ${contact.person.title}` : ""}
        </p>
      ) : null}
      {ways.length > 0 ? (
        <ul className="mt-2 space-y-1 text-sm">
          {ways.map((way) => (
            <li key={way.href} className="flex flex-wrap items-center gap-2">
              <a
                href={way.href}
                className="break-all text-ink underline underline-offset-4"
                {...(way.href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {way.text}
              </a>
              {way.note ? <span className="text-xs text-ink-muted">{way.note}</span> : null}
            </li>
          ))}
        </ul>
      ) : contact.person ? null : (
        <p className="mt-1 text-sm text-ink-muted">No contact was found.</p>
      )}
      {customer.address ? <p className="mt-2 text-sm text-ink-muted">{customer.address}</p> : null}
      {found.length > 0 ? (
        <p className="mt-4 text-xs text-ink-muted">Found through: {found.join(", ")}</p>
      ) : null}
    </section>
  );
}
