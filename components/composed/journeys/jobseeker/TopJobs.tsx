"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { ListSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import { fetchCompanies } from "@/lib/api-client/client";
import { useMatch } from "@/lib/data/match";
import { useLive } from "@/lib/data/use-live";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { payLine, whereLine } from "@/lib/jobs/row";
import type { Company } from "@/lib/types";

import { JobReasons } from "./JobReasons";
import { JobScore } from "./JobScore";

const SHOWN = 3;

function Job({ row, searching }: { row: Company; searching: boolean }) {
  return (
    <li className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <CompanyLogo logoUrl={row.logo_url ?? null} seed={row.domain} size="sm" />
      <div className="min-w-0 flex-1">
        <Link
          href={`/companies/${row.id}`}
          className="break-words font-sans-semibold text-ink underline-offset-4 hover:underline"
        >
          {row.matched_role_title ?? "No opening listed"}
        </Link>
        <p className="mb-1 text-sm text-ink-muted">
          {[jobCompanyName(row), whereLine(row), payLine(row)].filter(Boolean).join(" · ")}
        </p>
        <JobReasons row={row} />
      </div>
      {row.fit_score == null ? null : (
        <span className="max-w-28 shrink-0 text-right text-sm">
          <JobScore row={row} searching={searching} />
        </span>
      )}
    </li>
  );
}

export function NoJobs() {
  return (
    <Panel title="Your best jobs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-sm text-ink-muted">
          No new jobs right now. A search looks for openings that fit you.
        </p>
        <Button href="/companies" size="sm">
          Open Jobs
        </Button>
      </div>
    </Panel>
  );
}

/** The best jobs not acted on yet; with `savedBefore`, only those already there by then. */
export function useTopJobs(savedBefore?: string) {
  return useLive(
    (token, signal) =>
      fetchCompanies(
        {
          stage: "researched",
          sort: "fit_desc",
          search: "",
          page: 1,
          pageSize: SHOWN,
          savedBefore,
        },
        token,
        signal,
      ),
    `companies-page:home:${savedBefore}`,
  );
}

export function TopJobs() {
  return <TopJobsPanel jobs={useTopJobs()} />;
}

/** Home's first block for a job search: the best jobs not acted on yet, or the search finding them. */
export function TopJobsPanel({
  jobs,
  empty = <NoJobs />,
}: {
  jobs: ReturnType<typeof useTopJobs>;
  /** Shown with no jobs and no search running. */
  empty?: ReactNode;
}) {
  const match = useMatch();
  const searching = match.status === "ready" && match.data.state === "running";
  if (jobs.status === "loading")
    return <ListSkeleton label="Loading your best jobs" rows={SHOWN} />;
  if (jobs.status === "error") {
    return <ErrorBlock what="your jobs" message={jobs.message} onRetry={jobs.reload} />;
  }
  const { items, total } = jobs.data;
  if (items.length > 0) {
    return (
      <Panel
        title="Your best jobs"
        action={
          <TextLink href="/companies">
            {total > items.length ? `See all ${total}` : "Open Jobs"}
          </TextLink>
        }
      >
        <ol className="divide-y divide-line">
          {items.map((row) => (
            <Job key={row.id} row={row} searching={searching} />
          ))}
        </ol>
      </Panel>
    );
  }
  if (match.status === "ready" && match.data.state === "running") {
    return (
      <LiveSteps
        title="Finding jobs that fit you"
        intro="They appear here as they are saved. You can leave this page."
        steps={match.data.steps ?? []}
        working
      />
    );
  }
  return empty;
}
