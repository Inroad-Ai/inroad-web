"use client";

import { useRef, type ReactNode } from "react";

import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";

export interface ListPages {
  page: number;
  setPage: (page: number) => void;
  pageCount: number;
  total: number;
  pageSize: number;
}

/** Every page that is a list: what it is and its one main action, what is running, how many,
 * search and filters, the list, page numbers, and what the list means on the right. Leave out
 * the parts a page has nothing for. */
export function ListPage({
  title,
  icon,
  info,
  actions,
  above,
  summary,
  detail,
  tools,
  pages,
  below,
  aside,
  children,
}: {
  title: string;
  icon: string;
  info?: string;
  actions?: ReactNode;
  /** Work that is running, and notes about the list. */
  above?: ReactNode;
  /** How many, in words: "15 people at 7 companies". */
  summary?: string;
  /** What to know about them, quieter and after the count. */
  detail?: string;
  /** A `ListTools`. */
  tools?: ReactNode;
  /** From `usePagination`. */
  pages?: ListPages;
  /** What belongs to the list but is not in it, such as what was left out. */
  below?: ReactNode;
  aside?: ReactNode;
  /** The list, or its empty state. */
  children: ReactNode;
}) {
  const top = useRef<HTMLDivElement>(null);
  const open = (page: number) => {
    pages?.setPage(page);
    // The next page starts at its first row, not where the last one was left.
    top.current?.scrollIntoView({ block: "start" });
  };
  const list = (
    <section ref={top} aria-label={title} className="min-w-0 scroll-mt-sticky">
      {summary || tools ? (
        <div className="mb-4 grid grid-cols-1 gap-3">
          {summary ? (
            <h2 className="text-lg font-sans-semibold text-ink">
              {summary}
              {detail ? (
                <span className="font-sans text-base text-ink-muted">{`, ${detail}`}</span>
              ) : null}
            </h2>
          ) : null}
          {tools}
        </div>
      ) : null}
      {children}
      {pages ? <Pagination {...pages} onChange={open} /> : null}
      {below ? <div className="mt-6 grid grid-cols-1 gap-3 empty:hidden">{below}</div> : null}
    </section>
  );
  return (
    <div className="min-w-0">
      <PageHeader title={title} icon={icon} info={info} actions={actions} />
      {above ? <div className="mb-4 grid grid-cols-1 gap-3 empty:hidden">{above}</div> : null}
      {aside ? (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-main-side">
          {list}
          <aside className="grid min-w-0 grid-cols-1 gap-4">{aside}</aside>
        </div>
      ) : (
        list
      )}
    </div>
  );
}
