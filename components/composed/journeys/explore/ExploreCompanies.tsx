"use client";

import Link from "next/link";
import { useState } from "react";

import { ListPage } from "@/components/composed/screen/ListPage";
import { NoMatch } from "@/components/composed/screen/NoMatch";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ListTools } from "@/components/ui/ListTools";
import { Notice } from "@/components/ui/Notice";
import { usePagination } from "@/hooks/usePagination";
import { counted, matches, savedDay } from "@/lib/explore/lists";
import { needsTools, ROWS_PAGE } from "@/lib/list-page";
import { safeHref } from "@/lib/safe-href";

import { useSaved } from "./hooks";

/** "company:viz.ai" -> "viz.ai"; a site only when the key is a domain. */
const domainOf = (id: string): string | null => {
  const key = id.replace(/^company:/, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(key) ? key : null;
};

/** Companies for an explore goal: the ones saved while exploring. */
export function ExploreCompanies() {
  const { items, remove, status, message, reload, failedFor } = useSaved();
  const [query, setQuery] = useState("");
  const companies = items.filter((i) => i.kind === "Company");
  const shown = companies.filter((c) => matches(query, c.label, c.id));
  const pages = usePagination(shown, ROWS_PAGE, query);

  return (
    <Screen>
      <ListPage
        title="Companies"
        icon="building"
        info="Press Save on any company in Explore to keep it here."
        summary={companies.length ? counted(companies.length, "company", "companies") : undefined}
        detail="saved while exploring"
        actions={
          <Button href="/explore" variant="quiet" size="sm">
            Find more in Explore
          </Button>
        }
        tools={
          needsTools(companies.length) ? (
            <ListTools
              find={{ label: "Search your companies", value: query, onChange: setQuery }}
              onClear={query ? () => setQuery("") : undefined}
            />
          ) : null
        }
        pages={pages}
      >
        {status === "loading" ? (
          <ListSkeleton label="Loading your saved companies" />
        ) : status === "error" ? (
          <ErrorBlock what="your saved companies" message={message} onRetry={reload} />
        ) : shown.length ? (
          <ul className="rounded-card border border-line bg-surface">
            {pages.pageItems.map((c) => {
              const domain = domainOf(c.id);
              const site = domain ? safeHref(`https://${domain}`) : null;
              return (
                <li
                  key={c.id}
                  className="flex items-center gap-3 border-t border-line p-4 first:border-t-0"
                >
                  <CompanyLogo logoUrl={null} seed={c.label} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-sans-semibold text-ink">{c.label}</p>
                    <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-ink-muted">
                      {site ? (
                        <a
                          href={site}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all underline underline-offset-4 hover:text-ink"
                        >
                          {domain}
                        </a>
                      ) : null}
                      <Link href={c.href} className="underline underline-offset-4 hover:text-ink">
                        Where you found it
                      </Link>
                      <span>Saved {savedDay(c.savedAt)}</span>
                    </p>
                    {failedFor(c.id, c.kind) ? (
                      <Notice size="xs">Could not remove {c.label}. Try again.</Notice>
                    ) : null}
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    aria-label={`Remove ${c.label} from saved`}
                    onClick={() => remove(c.id)}
                  >
                    Remove
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : companies.length ? (
          <NoMatch total={companies.length} many="companies" onClear={() => setQuery("")} />
        ) : (
          <EmptyBlock
            title="No companies saved yet"
            action={
              <Button href="/explore" size="sm">
                Open Explore
              </Button>
            }
          >
            Open a problem in any industry and press Save beside a company. It shows here, with a
            link back to where you found it.
          </EmptyBlock>
        )}
      </ListPage>
    </Screen>
  );
}
