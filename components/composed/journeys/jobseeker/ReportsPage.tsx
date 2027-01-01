"use client";

import type { ReactNode } from "react";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { PageSkeleton } from "@/components/composed/screen/Skeletons";
import { Button } from "@/components/ui/Button";
import { useHasJobGoal } from "@/lib/data/goals";
import { useJobReport } from "@/lib/data/reports";

import { JobGoalGate } from "./JobGoalGate";
import { LeftOutPanel } from "./LeftOutPanel";
import { ReportPanels } from "./ReportPanels";

const PAGE = {
  title: "Reports",
  icon: "trend",
  info: "How your job search is going, in numbers.",
};

function Report() {
  const report = useJobReport();
  const frame = (content: ReactNode) => <RecordPage {...PAGE}>{content}</RecordPage>;
  if (report.status === "loading") return frame(<PageSkeleton label="Loading your report" />);
  if (report.status === "error") {
    return frame(
      <ErrorBlock what="your report" message={report.message} onRetry={report.reload} />,
    );
  }
  const { stats, insights } = report.data;
  if (stats.total_companies === 0) {
    return frame(
      <EmptyBlock
        title="Nothing to report yet"
        action={
          <Button href="/companies" size="sm">
            See jobs
          </Button>
        }
      >
        Your numbers show here once we find jobs.
      </EmptyBlock>,
    );
  }
  return (
    <RecordPage
      {...PAGE}
      headline="Your search so far"
      numbers={[
        { value: stats.total_companies, label: "Jobs saved" },
        { value: insights.companies_with_fit, label: "Fit you" },
        { value: insights.fitting_roles, label: "Open roles that fit" },
        { value: insights.contacts_ready, label: "People to write to" },
        { value: insights.contacts_with_email, label: "With an email" },
      ]}
    >
      <ReportPanels stats={stats} insights={insights} />
      <LeftOutPanel />
    </RecordPage>
  );
}

export function ReportsPage() {
  const job = useHasJobGoal();
  return (
    <Screen>
      {job ? (
        <Report />
      ) : (
        <RecordPage {...PAGE}>
          <JobGoalGate>{null}</JobGoalGate>
        </RecordPage>
      )}
    </Screen>
  );
}
