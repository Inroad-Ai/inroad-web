import type { ReactNode } from "react";

import { days, leftOutLabel, reasonLabel, share } from "@/lib/founder/report";
import type { FounderReport } from "@/lib/founder/reports-api";

import { ReportCard } from "./ReportCard";

function Bars({
  rows,
  tone = "bg-accent",
}: {
  rows: { label: string; width: number; value: string }[];
  tone?: string;
}) {
  return (
    <ul className="grid gap-3 text-sm">
      {rows.map((row, index) => (
        <li
          key={`${row.label}:${index}`}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-x-3 gap-y-1 max-sm:grid-cols-[minmax(0,1fr)_auto]"
        >
          <span className="break-words text-ink max-sm:col-span-2">{row.label}</span>
          <span aria-hidden="true" className="h-3 rounded-full bg-surface-raised">
            <span className={`block h-3 rounded-full ${tone}`} style={{ width: `${row.width}%` }} />
          </span>
          <span className="text-right font-sans-semibold text-ink">{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-ink-muted">{children}</p>
);

type Answers = FounderReport["by_kind"];

function AnswerBars({ rows, empty }: { rows: Answers; empty: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <Bars
      rows={rows.map((row) => ({
        label: row.label,
        width: share(row.answered, row.written),
        value: `${row.answered} of ${row.written}`,
      }))}
    />
  );
}

/** Why each company was chosen, against who answered. */
export function ByReason({ report }: { report: FounderReport }) {
  return (
    <ReportCard title="Which reason gets answers">
      <AnswerBars
        rows={(report.by_reason ?? []).map((row) => ({ ...row, label: reasonLabel(row.label) }))}
        empty={
          report.totals.written
            ? "None of the companies you wrote to matched one of your buying signals yet."
            : "Shows after your first email goes out."
        }
      />
    </ReportCard>
  );
}

export function ByKind({ report }: { report: FounderReport }) {
  return (
    <ReportCard title="Which kind of customer answers">
      <AnswerBars rows={report.by_kind} empty="Shows after your first email goes out." />
    </ReportCard>
  );
}

export function AnswerTimes({ report }: { report: FounderReport }) {
  const most = Math.max(1, ...report.answer_times.map((item) => item.days));
  return (
    <ReportCard title="How long they take to answer">
      {report.answer_times.length ? (
        <Bars
          rows={report.answer_times.map((item) => ({
            label: item.name,
            width: share(item.days, most),
            value: days(item.days),
          }))}
        />
      ) : (
        <Empty>Shows after the first answer.</Empty>
      )}
    </ReportCard>
  );
}

export function LeftOut({ report, action }: { report: FounderReport; action: ReactNode }) {
  const most = Math.max(1, ...report.left_out.map((item) => item.count));
  return (
    <ReportCard title="Left out by you, and why" action={action}>
      {report.left_out.length ? (
        <Bars
          tone="bg-line-strong"
          rows={report.left_out.map((item) => ({
            label: leftOutLabel(item.reason),
            width: share(item.count, most),
            value: String(item.count),
          }))}
        />
      ) : (
        <Empty>You have not left any company out.</Empty>
      )}
    </ReportCard>
  );
}
