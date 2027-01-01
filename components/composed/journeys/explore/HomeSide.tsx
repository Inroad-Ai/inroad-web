"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { IconButton } from "@/components/ui/IconButton";
import { CloseIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { Skeleton } from "@/components/ui/Skeleton";
import { Ic } from "@/components/ui/kit";
import { useExploreIndustries } from "@/lib/data/explore";

import { useLastVisited, useSaved } from "./hooks";

const TOP = 6;
const ROW = "flex items-center justify-between gap-3 border-t border-line py-2 text-sm";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <Eyebrow as="h2" className="mb-2">
        {title}
      </Eyebrow>
      {children}
    </section>
  );
}

/** Home's side column: the largest industries, where the person left off, and saved. */
export function HomeSide({ goalSlug }: { goalSlug?: string }) {
  const industries = useExploreIndustries();
  const { last, forget } = useLastVisited();
  const { counts, status } = useSaved();

  return (
    <aside className="grid content-start gap-8">
      <Block title="Industries">
        {industries.status === "loading" ? (
          <Skeleton className="h-40 rounded-md" />
        ) : industries.status === "error" ? (
          <Notice>{industries.message}</Notice>
        ) : (
          <ul>
            {[...industries.data]
              .sort((a, b) => b.companiesTotal - a.companiesTotal)
              .slice(0, TOP)
              .map((i) => (
                <li key={i.slug} className={ROW}>
                  <Link
                    href={`/explore/${i.slug}`}
                    className={`min-w-0 truncate hover:underline hover:underline-offset-4 ${
                      i.slug === goalSlug ? "font-sans-semibold text-ink" : "text-ink"
                    }`}
                  >
                    {i.name}
                  </Link>
                  {i.slug === goalSlug ? (
                    <span className="shrink-0 text-xs text-signal-teal">Your goal</span>
                  ) : null}
                </li>
              ))}
            <li className={ROW}>
              <Link
                href="/explore"
                className="flex items-center gap-1 text-ink-muted hover:text-ink"
              >
                All {industries.data.length} industries
                <Ic n="arrow" size="s" />
              </Link>
            </li>
          </ul>
        )}
      </Block>

      {last ? (
        <Block title="Continue">
          <div className={ROW}>
            <Link
              href={last.href}
              className="min-w-0 truncate text-ink hover:underline hover:underline-offset-4"
            >
              {last.label}
            </Link>
            <IconButton label="Remove this suggestion" onClick={forget} className="h-6 w-6">
              <CloseIcon className="h-3 w-3" />
            </IconButton>
          </div>
        </Block>
      ) : null}

      <Block title="Saved">
        <div className={ROW}>
          <span className="text-ink">
            {status === "loading"
              ? "Loading your saved list"
              : status === "error"
                ? "Could not load your saved list"
                : counts.total
                  ? `${counts.companies} companies, ${counts.people} people`
                  : "Nothing saved yet"}
          </span>
          <Link
            href="/saved"
            aria-label="Open saved"
            className="flex shrink-0 items-center text-ink-muted hover:text-ink"
          >
            <Ic n="arrow" size="s" />
          </Link>
        </div>
      </Block>

      <p className="text-xs text-ink-muted">
        Everything here comes from public sources IntroLee reads: company websites, job boards, news
        and investor pages.
      </p>
    </aside>
  );
}
