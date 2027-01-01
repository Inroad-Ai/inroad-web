"use client";

import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetchCompanies } from "@/lib/api-client/client";
import { useLive } from "@/lib/data/use-live";
import { jobCompanyName } from "@/lib/jobs/company-name";

const ROW = "flex items-center gap-2 rounded-sm px-2 py-2 text-sm hover:bg-surface-raised";

export function ResumeRail({ current }: { current: string | null }) {
  const list = useLive(
    (token, signal) =>
      fetchCompanies({ page: 1, pageSize: 20, sort: "updated_desc" }, token, signal),
    "companies-resume-rail",
  );
  return (
    <nav aria-label="Your version for" className="grid min-w-0 grid-cols-1 content-start gap-1">
      <h2 className="px-2 text-sm font-sans-semibold text-ink">Your version for</h2>
      <Link
        href="/resume"
        aria-current={current ? undefined : "page"}
        className={`${ROW} ${current ? "text-ink" : "bg-accent-subtle font-sans-semibold text-ink"}`}
      >
        Your main resume
      </Link>
      {list.status === "loading" ? (
        <div role="status" aria-label="Loading your jobs" className="grid gap-2 px-2">
          <Skeleton className="h-9 w-full rounded-md" />
          <Skeleton className="h-9 w-full rounded-md" />
          <Skeleton className="h-9 w-full rounded-md" />
        </div>
      ) : null}
      {list.status === "error" ? (
        <p className="px-2 text-sm text-ink-muted">
          Could not load your jobs.{" "}
          <Button size="xs" variant="ghost" onClick={list.reload}>
            Try again
          </Button>
        </p>
      ) : null}
      {list.status === "ready" && list.data.items.length === 0 ? (
        <p className="px-2 text-sm text-ink-muted">Jobs appear here once we find some.</p>
      ) : null}
      {list.status === "ready"
        ? list.data.items.map((row) => (
            <Link
              key={row.id}
              href={`/resume?company=${row.id}`}
              aria-current={row.id === current ? "page" : undefined}
              className={`${ROW} ${row.id === current ? "bg-accent-subtle" : ""}`}
            >
              <CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="xs" />
              <span className="min-w-0">
                <span className="block truncate text-ink">{jobCompanyName(row)}</span>
                {row.matched_role_title ? (
                  <span className="block truncate text-xs text-ink-muted">
                    {row.matched_role_title}
                  </span>
                ) : null}
              </span>
            </Link>
          ))
        : null}
      <p className="mt-2 px-2 text-xs text-ink-muted">
        We only suggest changes to words already on your resume. Nothing is invented.
      </p>
    </nav>
  );
}
