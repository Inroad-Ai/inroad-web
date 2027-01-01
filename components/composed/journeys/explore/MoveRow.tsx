import { Provenance } from "@/components/ui/Provenance";
import { TextLink } from "@/components/ui/TextLink";
import type { ExploreMove } from "@/lib/data/explore";
import { dayOf } from "@/lib/explore/news";
import { safeHref } from "@/lib/safe-href";
import { ago } from "@/lib/workspace/dates";

import { KindBadge } from "./KindBadge";

/** Provider names stored on events, said the way a reader would. */
export const sourceLabel = (name: string) =>
  ({ first_party: "Company site", gdelt: "News", "funding index": "Funding report" })[name] ?? name;

export function MoveRow({ move: m }: { move: ExploreMove }) {
  const companyLink = safeHref(m.companyHref);
  const sourceLink = safeHref(m.sourceUrl);
  const day = (
    <span className="text-xs text-ink-muted" title={ago(m.daysAgo)}>
      {dayOf(m.daysAgo)}
    </span>
  );
  return (
    <li className="flex items-start gap-3 border-t border-line p-4 text-sm first:border-t-0">
      <span className="w-16 shrink-0 max-sm:hidden">{day}</span>
      <div className="min-w-0 flex-1">
        {companyLink ? (
          <a
            href={companyLink}
            target="_blank"
            rel="noreferrer noopener"
            className="break-words font-sans-semibold text-ink hover:underline hover:underline-offset-4"
          >
            {m.text}
          </a>
        ) : (
          <p className="break-words font-sans-semibold text-ink">{m.text}</p>
        )}
        {m.note ? <p className="mt-0.5 text-ink-muted">{m.note}</p> : null}
        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="sm:hidden">{day}</span>
          <Provenance kind={m.source} />
          {sourceLink ? (
            <TextLink href={sourceLink} external>
              {sourceLabel(m.sourceName)}
            </TextLink>
          ) : (
            <span>{sourceLabel(m.sourceName)}</span>
          )}
        </p>
      </div>
      <KindBadge kind={m.kind} />
    </li>
  );
}
