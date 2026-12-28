import { dateOf } from "@/lib/founder/history";
import { rateText, share } from "@/lib/founder/report";
import type { FounderReport } from "@/lib/founder/reports-api";

import { ReportCard } from "./ReportCard";

const COLUMNS = [
  { key: "found", label: "Found" },
  { key: "written", label: "Written to" },
  { key: "answered", label: "Answered" },
  { key: "calls", label: "Calls" },
  { key: "won", label: "Won" },
] as const;

function Bar({ value, most, tone }: { value: number; most: number; tone: string }) {
  return (
    <span className="flex h-full w-5 flex-col items-center justify-end">
      {value ? <span className="text-xs font-sans-semibold text-ink">{value}</span> : null}
      <span
        className={`w-full rounded-t-sm ${tone}`}
        style={{ height: `${share(value, most) * 0.8}%` }}
      />
    </span>
  );
}

/** The same numbers are in the table below, which is what a screen reader reads. */
export function WeekChart({ report }: { report: FounderReport }) {
  const most = Math.max(1, ...report.weeks.flatMap((week) => [week.sent, week.answered]));
  return (
    <ReportCard title="Emails and answers each week">
      <div aria-hidden="true">
        <ul className="flex h-44 gap-2">
          {report.weeks.map((week) => (
            <li key={week.start} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className="flex w-full flex-1 items-end justify-center gap-0.5 border-b border-line">
                <Bar value={week.sent} most={most} tone="bg-accent-line" />
                <Bar value={week.answered} most={most} tone="bg-accent" />
              </span>
              <span className="whitespace-nowrap text-xs text-ink-muted">{dateOf(week.start)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex gap-4 text-sm text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-accent-line" /> Sent
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-accent" /> Answered
          </span>
        </p>
      </div>
    </ReportCard>
  );
}

export function WeekTable({ report }: { report: FounderReport }) {
  return (
    <div className="mt-4">
      <ReportCard
        title="Week by week"
        action={<p className="text-sm text-ink-muted">{rateText(report.reply_rate ?? null)}</p>}
      >
        <div className="overflow-x-auto tiny:-mx-4">
          <table className="w-full text-sm">
            <caption className="sr-only">Numbers for each week and in total</caption>
            <thead>
              <tr className="text-ink-muted">
                <th scope="col" className="py-2 text-left align-bottom font-normal max-sm:text-xs">
                  Week of
                </th>
                {COLUMNS.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className="py-2 pl-2 tiny:pl-1 text-right align-bottom font-normal max-sm:text-xs"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.weeks.map((week) => (
                <tr key={week.start} className="border-t border-line text-ink">
                  <th scope="row" className="whitespace-nowrap py-2 text-left font-normal">
                    {dateOf(week.start)}
                  </th>
                  {COLUMNS.map((column) => (
                    <td key={column.key} className="py-2 text-right">
                      {week[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line-strong font-sans-semibold text-ink">
                <th scope="row" className="py-2 text-left">
                  All time
                </th>
                {COLUMNS.map((column) => (
                  <td key={column.key} className="py-2 text-right">
                    {report.totals[column.key]}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </ReportCard>
    </div>
  );
}
