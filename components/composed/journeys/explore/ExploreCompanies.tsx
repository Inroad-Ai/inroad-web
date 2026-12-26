"use client";

import Link from "next/link";

import { ErrorBlock, EmptyBlock, Screen } from "@/components/composed/screen/Screen";
import { PageTitle } from "@/components/composed/workspace/PageTitle";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { safeHref } from "@/lib/safe-href";

import { useSaved } from "./hooks";

const dateOf = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** "company:viz.ai" -> "viz.ai"; a site only when the key is a domain. */
const domainOf = (id: string): string | null => {
  const key = id.replace(/^company:/, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(key) ? key : null;
};

/** Companies for an explore goal: the ones saved while exploring. */
export function ExploreCompanies() {
  const { items, remove, status, message, reload } = useSaved();
  const companies = items.filter((i) => i.kind === "Company");

  return (
    <Screen>
      <PageTitle
        title="Companies"
        sub={
          status === "ready"
            ? `${companies.length} saved while exploring. Press Save on any company in Explore to keep it here.`
            : "Press Save on any company in Explore to keep it here."
        }
        actions={
          <Button href="/explore" variant="quiet" size="sm">
            Find more in Explore
          </Button>
        }
      />
      {status === "loading" ? (
        <Skeleton className="h-40 rounded-md" />
      ) : status === "error" ? (
        <ErrorBlock what="your saved companies" message={message} onRetry={reload} />
      ) : companies.length === 0 ? (
        <EmptyBlock
          title="No companies saved yet"
          action={
            <Button href="/explore" size="sm">
              Open Explore
            </Button>
          }
        >
          Open a problem in any industry and press Save beside a company. It shows here, with a link
          back to where you found it.
        </EmptyBlock>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {companies.map((c, n) => {
            const domain = domainOf(c.id);
            const site = domain ? safeHref(`https://${domain}`) : null;
            return (
              <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                <Avatar name={c.label} size="sm" />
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
                    <span>Saved {dateOf(c.savedAt)}</span>
                  </p>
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
      )}
    </Screen>
  );
}
