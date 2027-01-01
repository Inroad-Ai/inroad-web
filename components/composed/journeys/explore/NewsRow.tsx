import Link from "next/link";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/Avatar";
import { Ic } from "@/components/ui/kit";
import type { ExploreFeedMove } from "@/lib/data/explore";
import { companyOf, dayOf } from "@/lib/explore/news";
import { safeHref } from "@/lib/safe-href";

import { KindBadge } from "./KindBadge";

/** One story on Home. `industry` names the industry it is from. */
export function NewsRow({ move, industry }: { move: ExploreFeedMove; industry: boolean }) {
  const company = companyOf(move);
  const source = safeHref(move.sourceUrl);
  const lead = company && move.text.startsWith(company);
  const day = dayOf(move.daysAgo);
  const meta: { key: string; node: ReactNode }[] = [];
  if (!lead && company) meta.push({ key: "company", node: company });
  if (industry)
    meta.push({
      key: "industry",
      node: (
        <Link
          href={`/explore/${move.industrySlug}/moving`}
          className="hover:text-ink hover:underline hover:underline-offset-4"
        >
          {move.industryName}
        </Link>
      ),
    });
  if (move.because) meta.push({ key: "because", node: move.because });
  return (
    <li className="flex items-start gap-3 border-t border-line py-3 first:border-t-0">
      <span className="w-16 shrink-0 pt-1 text-xs text-ink-muted max-sm:hidden">{day}</span>
      <Avatar name={company} size="xs" />
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm text-ink">
          {lead ? (
            <>
              <span className="font-sans-semibold">{company}</span>
              {move.text.slice(company.length)}
            </>
          ) : (
            move.text
          )}
        </p>
        <p className="mt-0.5 text-xs text-ink-muted">
          <span className="sm:hidden">{day} · </span>
          {meta.length
            ? meta.map(({ key, node }, i) => (
                <span key={key}>
                  {i ? " · " : ""}
                  {node}
                </span>
              ))
            : "Public source"}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3 max-sm:flex-col max-sm:items-end max-sm:gap-1">
        <KindBadge kind={move.kind} />
        {source ? (
          <a
            href={source}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`Read: ${move.text}`}
            className="flex min-h-6 items-center gap-1 text-xs font-sans-semibold text-ink-muted hover:text-ink"
          >
            Read
            <Ic n="arrow" size="s" />
          </a>
        ) : null}
      </div>
    </li>
  );
}
