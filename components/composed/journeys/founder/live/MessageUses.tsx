import { Card } from "@/components/ui/Card";
import type { FounderContact } from "@/lib/api-client/client";

import { OutLink } from "./OutLink";

const MAX_QUOTES = 3;

/** The facts the message was written from, so the founder can check each one. */
export function MessageUses({ contact }: { contact: FounderContact }) {
  const quotes = contact.customer.proof.slice(0, MAX_QUOTES);
  const site = contact.site;
  return (
    <section aria-label="What this message uses" className="space-y-3">
      <h3 className="font-serif text-lg text-ink">What this message uses</h3>
      {site ? (
        <Card variant="nested" padding="sm">
          <p className="text-xs text-ink-muted">From their website</p>
          <p className="mt-1 break-words text-sm text-ink">
            {site.description || site.headings?.join(". ") || site.title}
          </p>
          <p className="mt-2 text-xs">
            <OutLink href={site.url}>See the page</OutLink>
          </p>
        </Card>
      ) : null}
      {quotes.length === 0 && !site ? (
        <p className="text-sm text-ink-muted">
          No exact words were found for this customer, so it uses why they fit.
        </p>
      ) : (
        <ul className="grid gap-3">
          {quotes.map((item) => (
            <li key={`${item.url}-${item.quote}`}>
              <Card variant="nested" padding="sm">
                <blockquote className="break-words text-sm text-ink">{item.quote}</blockquote>
                <p className="mt-2 text-xs">
                  <OutLink href={item.url}>See the page</OutLink>
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {contact.competitors.length > 0 ? (
        <p className="text-sm text-ink-muted">
          Listed as a customer of {contact.competitors.map((c) => c.name).join(", ")}.
        </p>
      ) : null}
    </section>
  );
}
