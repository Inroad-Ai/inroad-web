"use client";

import Link from "next/link";

import { Ic } from "@/components/ui/kit";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { usePagination } from "@/hooks/usePagination";
import type { ExploreProblemCard } from "@/lib/data/explore";
import { counted } from "@/lib/explore/lists";
import { ROWS_PAGE } from "@/lib/list-page";

export function IndustryProblems({
  slug,
  problems,
}: {
  slug: string;
  problems: readonly ExploreProblemCard[];
}) {
  const pages = usePagination(problems, ROWS_PAGE);
  return (
    <Panel title="Problems companies say they solve">
      {problems.length === 0 ? (
        <p className="text-sm text-ink-muted">
          Not enough companies share a problem yet. We list a problem once several say it.
        </p>
      ) : (
        <>
          <ul>
            {pages.pageItems.map((p) => (
              <li key={p.slug} className="border-t border-line first:border-t-0">
                <Link
                  href={`/explore/${slug}/${p.slug}`}
                  className="group flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block font-sans-semibold text-ink group-hover:underline group-hover:underline-offset-4">
                      {p.title}
                    </span>
                    <span className="block text-ink-muted">{p.summary}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted">
                    {counted(p.companyCount, "company", "companies")}
                    <Ic n="arrow" size="s" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination {...pages} onChange={pages.setPage} />
        </>
      )}
    </Panel>
  );
}
