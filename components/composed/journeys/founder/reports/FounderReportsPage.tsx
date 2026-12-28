"use client";

import Link from "next/link";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useFounderReport } from "@/lib/data/founder-reports";
import { nextSteps, reportAdvice, reportHeadline } from "@/lib/founder/report";
import type { FounderReport } from "@/lib/founder/reports-api";

import { GoalGate, LoadingRows } from "../live/GoalGate";
import { AnswerTimes, ByKind, LeftOut } from "./ReportBars";
import { NextSteps } from "./NextSteps";
import { WeekChart, WeekTable } from "./ReportWeeks";

/** Prints the report alone; the menu and top bar stay off the page. */
const PRINT = "@media print { aside, header.top { display: none !important; } }";

function Report({ report }: { report: FounderReport }) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-sans-semibold text-ink">{reportHeadline(report)}</h2>
          <p className="text-sm text-ink-muted">{reportAdvice(report)}</p>
        </div>
        {report.drafts_waiting ? (
          <Button href="/messages" className="max-sm:h-11 print:hidden">
            {report.drafts_waiting === 1 ? "Read 1 email" : `Read ${report.drafts_waiting} emails`}
          </Button>
        ) : null}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <WeekChart report={report} />
        <ByKind report={report} />
        <AnswerTimes report={report} />
        <LeftOut
          report={report}
          action={
            <Link href="/product" className="text-sm text-accent underline print:hidden">
              Change what we leave out
            </Link>
          }
        />
      </div>
      <WeekTable report={report} />
      <NextSteps steps={nextSteps(report)} />
    </>
  );
}

function ReportsBody({ goalId }: { goalId: string }) {
  const report = useFounderReport(goalId);

  const body = () => {
    if (report.status === "loading") return <LoadingRows label="Loading your report" />;
    if (report.status === "error") {
      return <ErrorBlock what="your report" message={report.message} onRetry={report.reload} />;
    }
    return <Report report={report.data} />;
  };

  return (
    <div className="max-w-5xl">
      <style>{PRINT}</style>
      <PageHeader
        title="Reports"
        icon="pie"
        info="Counted from the companies found, your emails, answers, calls and results."
        actions={
          <Button
            size="sm"
            variant="quiet"
            className="max-sm:h-11"
            disabled={report.status !== "ready"}
            onClick={() => window.print()}
          >
            Download as PDF
          </Button>
        }
      />
      {body()}
    </div>
  );
}

export function FounderReportsPage() {
  return <GoalGate title="Reports">{(goalId) => <ReportsBody goalId={goalId} />}</GoalGate>;
}
