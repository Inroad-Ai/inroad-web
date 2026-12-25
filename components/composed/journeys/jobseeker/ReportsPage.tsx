"use client";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatStrip } from "@/components/ui/StatStrip";
import { useJobReport } from "@/lib/data/reports";

import { JobGoalGate } from "./JobGoalGate";
import { LeftOutPanel } from "./LeftOutPanel";
import { ReportPanels } from "./ReportPanels";

function Report() {
  const report = useJobReport();
  if (report.status === "loading") {
    return (
      <div className="grid gap-3" role="status" aria-label="Loading your report">
        <Skeleton className="h-20 w-full rounded-md" />
        <Skeleton className="h-40 w-full rounded-md" />
      </div>
    );
  }
  if (report.status === "error") {
    return <ErrorBlock what="your report" message={report.message} onRetry={report.reload} />;
  }
  const { stats, insights } = report.data;
  if (stats.total_companies === 0) {
    return (
      <EmptyBlock
        title="Nothing to report yet"
        action={
          <Button href="/companies" size="sm">
            See jobs
          </Button>
        }
      >
        Your numbers show here once we find jobs.
      </EmptyBlock>
    );
  }
  return (
    <div className="grid max-w-3xl gap-4">
      <h2 className="text-base font-sans-semibold text-ink">Your search so far</h2>
      <StatStrip
        items={[
          { value: stats.total_companies, label: "Jobs saved" },
          { value: insights.companies_with_fit, label: "Fit you" },
          { value: insights.fitting_roles, label: "Open roles that fit" },
          { value: insights.contacts_ready, label: "People to write to" },
          { value: insights.contacts_with_email, label: "With an email" },
        ]}
      />
      <ReportPanels stats={stats} insights={insights} />
      <LeftOutPanel />
    </div>
  );
}

export function ReportsPage() {
  return (
    <Screen>
      <PageHeader title="Reports" icon="trend" />
      <JobGoalGate>
        <Report />
      </JobGoalGate>
    </Screen>
  );
}
