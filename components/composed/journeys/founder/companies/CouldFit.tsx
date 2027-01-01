"use client";

import { useState } from "react";

import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ListTools } from "@/components/ui/ListTools";
import { Pagination } from "@/components/ui/Pagination";
import { Panel } from "@/components/ui/Panel";
import { RowList } from "@/components/ui/RowList";
import { TextLink } from "@/components/ui/TextLink";
import { usePagination } from "@/hooks/usePagination";
import type { FounderCustomer } from "@/lib/api-client/client";
import type { ProductRef } from "@/lib/data/founder";
import { matchesWords } from "@/lib/data/list-search";
import { companyKey, domainOf, webLink } from "@/lib/founder/customers";
import { logoOf } from "@/lib/founder/facts";
import { foundLine } from "@/lib/founder/live";
import { CHECK_AT_ONCE, couldFitTitle, SEARCH_WORDS, whyExplore } from "@/lib/founder/more";
import { needsTools } from "@/lib/list-page";

import { StartConfirm } from "../live/StartConfirm";

const PAGE_SIZE = 6;

/** Companies a search found and did not read: why each is worth a look, and the way to have
 * them read. */
export function CouldFit({
  target,
  customers,
  running = false,
  busy = false,
}: {
  target: ProductRef;
  customers: FounderCustomer[];
  /** They are being read now. */
  running?: boolean;
  /** Another search is running, and only one runs at a time. */
  busy?: boolean;
}) {
  const [query, setQuery] = useState("");
  const found = customers.filter((customer) =>
    matchesWords(query, [customer.name, whyExplore(customer)]),
  );
  const pages = usePagination(found, PAGE_SIZE, query);
  if (!customers.length) return null;
  const many = customers.length > CHECK_AT_ONCE;
  return (
    <Panel
      title={couldFitTitle(customers.length)}
      tone="accent"
      action={
        running || busy ? null : (
          <StartConfirm
            target={target}
            task="check"
            label={many ? `Check ${CHECK_AT_ONCE} now` : undefined}
          />
        )
      }
    >
      <p className="text-sm text-ink-muted" role="status">
        {running
          ? `${SEARCH_WORDS.check.heading}. ${SEARCH_WORDS.check.tagline}`
          : busy
            ? "You can check them when the search that is running ends."
            : "Each came up for a reason. We read their websites when you ask, and the ones that fit join your list."}
      </p>
      {needsTools(customers.length) ? (
        <div className="mt-3">
          <ListTools find={{ label: "Search these companies", value: query, onChange: setQuery }} />
        </div>
      ) : null}
      <RowList className="mt-2">
        {pages.pageItems.map((customer) => {
          const site = webLink(customer.url);
          const why = whyExplore(customer);
          const through = foundLine(customer);
          return (
            <li key={companyKey(customer)} className="flex items-start gap-3 py-3 text-sm">
              <CompanyLogo logoUrl={logoOf(customer)} seed={domainOf(customer)} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="break-words font-sans-semibold text-ink">{customer.name}</p>
                <p className="break-words text-ink sm:line-clamp-2">{why}</p>
                {through && through !== why ? (
                  <p className="text-xs text-ink-muted">{through}</p>
                ) : null}
              </div>
              {site ? (
                <TextLink href={site} external className="shrink-0">
                  Open website
                </TextLink>
              ) : null}
            </li>
          );
        })}
      </RowList>
      {found.length ? null : (
        <p className="py-3 text-sm text-ink-muted">None of these companies matches your search.</p>
      )}
      <Pagination
        page={pages.page}
        pageCount={pages.pageCount}
        total={pages.total}
        pageSize={pages.pageSize}
        onChange={pages.setPage}
      />
    </Panel>
  );
}
