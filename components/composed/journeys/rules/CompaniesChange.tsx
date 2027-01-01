"use client";

import { useState } from "react";

import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { StatStrip } from "@/components/ui/StatStrip";
import { usePagination } from "@/hooks/usePagination";
import type { ChecksPreview } from "@/lib/api-client/founder-fit";
import { matchesWords } from "@/lib/data/list-search";
import { domainOf } from "@/lib/founder/customers";
import {
  changesLine,
  inMatchOrder,
  matchCounts,
  matchWords,
  wayOf,
  type Way,
} from "@/lib/founder/choosing";

const PAGE_SIZE = 8;
const WAY: Record<Way, { tone: BadgeTone; text: string }> = {
  up: { tone: "success", text: "Up" },
  down: { tone: "warning", text: "Down" },
  same: { tone: "neutral", text: "Same" },
};

/** "What changes": the founder's own companies with the match these checks would give each. */
export function CompaniesChange({
  preview,
  changed,
  waiting,
}: {
  preview: ChecksPreview;
  /** The checks differ from the saved ones. */
  changed: boolean;
  waiting: boolean;
}) {
  const [query, setQuery] = useState("");
  const companies = preview.companies;
  const rows = inMatchOrder(companies, changed);
  const found = rows.filter((company) => matchesWords(query, [company.name]));
  const pages = usePagination(found, PAGE_SIZE, query);
  const summary = changed
    ? `${changesLine(companies)} Nothing is saved yet.`
    : "Your companies as they are now. Move a slider to see who goes up or down.";
  return (
    <section className="rounded-card border border-accent-line p-4">
      <h2 className="font-sans-semibold text-ink">What changes</h2>
      <p className="mt-1 text-sm text-ink-muted" role="status">
        {waiting ? "Working out the new matches." : summary}
      </p>
      <div className="mt-3">
        <StatStrip
          inset
          items={matchCounts(companies).map(({ label, before, after }) => ({
            label: after === before ? label : `${label}, was ${before}`,
            value: after,
          }))}
        />
      </div>
      {companies.length > PAGE_SIZE ? (
        <div className="mt-3">
          <ListTools find={{ label: "Find a company", value: query, onChange: setQuery }} />
        </div>
      ) : null}
      {found.length ? (
        <ul className="mt-2 divide-y divide-line" aria-busy={waiting}>
          {pages.pageItems.map((company) => {
            const way = WAY[wayOf(company)];
            return (
              <li key={company.rank} className="flex items-start gap-3 py-2.5 text-sm">
                <CompanyLogo logoUrl={null} seed={domainOf(company)} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-sans-semibold text-ink">{company.name}</p>
                  <p className="text-ink-muted">{matchWords(company)}</p>
                  {company.fails?.length ? (
                    <p className="break-words text-xs text-ink-muted">
                      {`Does not pass: ${company.fails.join(", ")}`}
                    </p>
                  ) : null}
                </div>
                {changed ? <Badge tone={way.tone}>{way.text}</Badge> : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">None of your companies has that name.</p>
      )}
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
    </section>
  );
}
