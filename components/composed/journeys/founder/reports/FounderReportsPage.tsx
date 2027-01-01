"use client";

import Link from "next/link";
import { useState } from "react";

import { RecordPage } from "@/components/composed/screen/RecordPage";
import { ErrorBlock } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Ic } from "@/components/ui/kit";
import { saveNoticeSettings, useNotices } from "@/lib/data/founder-reminders";
import { useFounderReport } from "@/lib/data/founder-reports";
import { nextSteps, reportAdvice, reportHeadline, reportNumbers } from "@/lib/founder/report";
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

  const data = report.status === "ready" ? report.data : null;
  if (report.status === "loading") return <LoadingRows label="Loading your report" />;
  return (
    <>
      <style>{PRINT}</style>
      <RecordPage
        title="Reports"
        icon="pie"
        info="Counted from the companies found, your emails, answers, calls and results."
        actions={
          <>
            <FridayEmail goalId={goalId} onFailed={setEmailFailed} />
            <Button size="sm" variant="quiet" disabled={!data} onClick={() => window.print()}>
              Download as PDF
            </Button>
          </>
        }
        headline={data ? reportHeadline(data) : undefined}
        advice={data ? reportAdvice(data) : undefined}
        next={
          data?.drafts_waiting ? (
            <Button href="/messages" className="print:hidden">
              {data.drafts_waiting === 1 ? "Read 1 email" : `Read ${data.drafts_waiting} emails`}
            </Button>
          ) : null
        }
        numbers={data ? reportNumbers(data) : []}
      >
        {emailFailed ? <Notice tone="error">Could not save. Try again.</Notice> : null}
        {data ? (
          <Report report={data} />
        ) : (
          <ErrorBlock
            what="your report"
            message={report.status === "error" ? report.message : undefined}
            onRetry={report.reload}
          />
        )}
      </RecordPage>
    </>
  );
}

export function FounderReportsPage() {
  return <GoalGate title="Reports">{(goalId) => <ReportsBody goalId={goalId} />}</GoalGate>;
}
