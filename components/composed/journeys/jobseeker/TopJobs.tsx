"use client";

import Link from "next/link";

import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextLink } from "@/components/ui/TextLink";
import { fetchCompanies } from "@/lib/api-client/client";
import { companyDisplayName } from "@/lib/company-brief";
import { useMatch } from "@/lib/data/match";
import { useLive } from "@/lib/data/use-live";
import { whereLine } from "@/lib/jobs/row";
import type { Company } from "@/lib/types";

import { JobReasons } from "./JobReasons";

const SHOWN = 3;

function Job({ row }: { row: Company }) {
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
          {[companyDisplayName(row), whereLine(row), row.match_facts?.salary]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <JobReasons row={row} />
      </div>
      {row.fit_score == null ? null : (
        <span className="shrink-0 whitespace-nowrap text-sm tabular-nums text-ink">
          {row.fit_score} of 100
        </span>
      )}
    </li>
  );
}

/** Home's first block for a job search: the best jobs not acted on yet, or the search finding them. */
export function TopJobs() {
  const jobs = useLive(
    (token, signal) =>
      fetchCompanies(
        { stage: "researched", sort: "fit_desc", search: "", page: 1, pageSize: SHOWN },
        token,
        signal,
      ),
    "companies-page:home",
  );
  const match = useMatch();
  if (jobs.status === "loading") return <Skeleton className="h-48 rounded-card" />;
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
            <Job key={row.id} row={row} />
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
  return (
    <Panel title="Your best jobs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-sm text-ink-muted">
          No new jobs right now. A search looks for openings that fit you.
        </p>
        <Button href="/companies" size="sm" variant="quiet">
          Open Jobs
        </Button>
      </div>
    </Panel>
  );
}
