import { Ic } from "@/components/ui/kit";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { otherPages, quotesOf } from "@/lib/data/meet-list";
import { safeHref } from "@/lib/safe-href";

function Source({ url, host, date }: { url: string; host: string; date?: string | null }) {
  const href = safeHref(url);
  return (
    <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
      <Ic n="link" size="xs" />
      {href ? (
        <TextLink href={href} external>
          {host}
        </TextLink>
      ) : (
        host
      )}
      {date ? <span>read {date}</span> : null}
    </span>
  );
}

/** Their own words, numbered, each with the page it is on. */
export function PersonQuotes({ person }: { person: MeetPerson }) {
  const quotes = quotesOf(person);
  const pages = otherPages(person);
  if (!quotes.length && !pages.length) return null;
  return (
    <section>
      <h3 className="font-sans-semibold text-ink">
        {quotes.length ? "What they said" : "Where they are named"}
      </h3>
      <ul className="mt-2 divide-y divide-line">
        {quotes.map((quote, i) => (
          <li key={quote.text} className="flex gap-3 py-3 first:pt-1">
            <span className="h-6 shrink-0 rounded-chip border border-accent-line bg-accent-subtle px-1.5 text-xs font-sans-semibold text-accent-hover">
              P{i + 1}
            </span>
            <div className="min-w-0">
              <q className="block break-words text-sm text-ink">{quote.text}</q>
              <Source url={quote.url} host={quote.host} date={quote.date} />
            </div>
          </li>
        ))}
        {pages.map((page) => (
          <li key={page.url} className="py-2 first:pt-1">
            <Source url={page.url} host={page.host} />
          </li>
        ))}
      </ul>
    </section>
  );
}
