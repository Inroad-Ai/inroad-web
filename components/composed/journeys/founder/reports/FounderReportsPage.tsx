"use client";

import Link from "next/link";
import { useState } from "react";

import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Ic } from "@/components/ui/kit";
import { saveNoticeSettings, useNotices } from "@/lib/data/founder-reminders";
import { useFounderReport } from "@/lib/data/founder-reports";
import { nextSteps, reportAdvice, reportHeadline } from "@/lib/founder/report";
import type { FounderReport } from "@/lib/founder/reports-api";

import { GoalGate, LoadingRows } from "../live/GoalGate";
import { AnswerTimes, ByKind, ByReason, LeftOut } from "./ReportBars";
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WeekChart report={report} />
        <ByReason report={report} />
        <AnswerTimes report={report} />
        <LeftOut
          report={report}
          action={
            <Link href="/product" className="text-sm text-accent underline print:hidden">
              Change what we leave out
            </Link>
          }
        />
        <div className="grid lg:col-span-2">
          <ByKind report={report} />
        </div>
      </div>
      <WeekTable report={report} />
      <NextSteps steps={nextSteps(report)} />
    </>
  );
}

/** The Friday email, offered only when this server sends email. */
function FridayEmail({
  goalId,
  onFailed,
}: {
  goalId: string;
  onFailed: (failed: boolean) => void;
}) {
  const notices = useNotices(goalId);
  const [busy, setBusy] = useState(false);
  if (notices.status !== "ready" || !notices.data.email_available) return null;
  const on = notices.data.weekly_report;

  async function change() {
    setBusy(true);
    onFailed(false);
    try {
      await saveNoticeSettings(goalId, { weekly_report: !on });
    } catch {
      onFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      size="sm"
      variant="quiet"
      className="max-sm:h-11"
      disabled={busy}
      onClick={() => void change()}
    >
      <Ic n="mail" size="s" />
      {on ? "Stop the Friday email" : "Email it to me on Fridays"}
    </Button>
  );
}

function ReportsBody({ goalId }: { goalId: string }) {
  const report = useFounderReport(goalId);
  const [emailFailed, setEmailFailed] = useState(false);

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
          <>
            <FridayEmail goalId={goalId} onFailed={setEmailFailed} />
            <Button
              size="sm"
              variant="quiet"
              className="max-sm:h-11"
              disabled={report.status !== "ready"}
              onClick={() => window.print()}
            >
              Download as PDF
            </Button>
          </>
        }
      />
      {emailFailed ? <Notice tone="error">Could not save. Try again.</Notice> : null}
      {body()}
    </div>
  );
}

export function FounderReportsPage() {
  return <GoalGate title="Reports">{(goalId) => <ReportsBody goalId={goalId} />}</GoalGate>;
}
