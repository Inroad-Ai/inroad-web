import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import type { KnownRow } from "@/lib/founder/results";

/** The saved product, one row per fact. The pencil opens Your product. */
export function WhatWeKnow({
  name,
  rows,
  reading = false,
  editable = true,
}: {
  name: string;
  rows: KnownRow[];
  /** Still reading, so a missing value may yet arrive. */
  reading?: boolean;
  editable?: boolean;
}) {
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-sm">
      <h2 className="break-words text-base font-sans-semibold text-ink">{`What we know about ${name}`}</h2>
      <dl className="mt-2 divide-y divide-line">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start gap-x-3 gap-y-0.5 py-2.5 text-sm max-sm:flex-wrap"
          >
            <dt className="w-24 shrink-0 text-ink-muted max-sm:w-full">{row.label}</dt>
            <dd className="min-w-0 flex-1 break-words">
              {row.value ? (
                <>
                  <span className="text-ink">{row.value}</span>
                  {row.source ? (
                    <span className="block text-xs text-ink-muted">{row.source}</span>
                  ) : null}
                </>
              ) : reading ? (
                <Skeleton className="mt-1.5 h-2.5 w-24" />
              ) : editable ? (
                <TextLink href="/product?tab=details">Not on your website. Add it</TextLink>
              ) : (
                <span className="text-ink-muted">Not on your website</span>
              )}
            </dd>
            {editable ? (
              <Link
                href="/product?tab=details"
                aria-label={`Change ${row.label.toLowerCase()}`}
                className="relative grid h-6 w-6 shrink-0 place-items-center rounded-sm text-ink-muted touch:after:absolute touch:after:-inset-2.5 touch:after:content-[''] hover:bg-ink/5 hover:text-ink"
              >
                <Ic n="pen" size="s" />
              </Link>
            ) : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
