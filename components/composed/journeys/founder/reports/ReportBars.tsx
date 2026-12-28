import type { ReactNode } from "react";

import { days, leftOutLabel, share } from "@/lib/founder/report";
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
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] items-center gap-3"
        >
          <span className="break-words text-ink">{row.label}</span>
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

export function ByKind({ report }: { report: FounderReport }) {
  return (
    <ReportCard title="Which kind of customer answers">
      {report.by_kind.length ? (
        <Bars
          rows={report.by_kind.map((kind) => ({
            label: kind.label,
            width: share(kind.answered, kind.written),
            value: `${kind.answered} of ${kind.written}`,
          }))}
        />
      ) : (
        <Empty>Shows after your first email goes out.</Empty>
      )}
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
