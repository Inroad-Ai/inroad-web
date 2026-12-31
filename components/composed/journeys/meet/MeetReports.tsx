"use client";

import { useMemo, useState } from "react";

import { EmptyBlock, ErrorBlock, Screen } from "@/components/composed/screen/Screen";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatStrip } from "@/components/ui/StatStrip";
import {
  barShare,
  responseBand,
  useMeetReport,
  type MeetReport,
  type MeetReportAction,
  type MeetReportLeftOut,
  type MeetReportReason,
  type MeetReportResponseTime,
  type MeetReportWeek,
} from "@/lib/data/meet-report";
import { reportActionHref } from "@/lib/data/meet-report-actions";
import { useGoals } from "@/lib/workspace/goals";

/** Meet people Reports: totals, four interactive tiles, and action cards. */
export function MeetReports() {
  const { active } = useGoals();
  const report = useMeetReport(active?.id);
  return (
    <Screen>
      <PageHeader title="Reports" />
      {report.status === "loading" ? <ReportLoading /> : null}
      {report.status === "error" ? (
        <ErrorBlock what="your report" message={report.message} onRetry={report.reload} />
      ) : null}
      {report.status === "ready" ? <ReportBody report={report.data} /> : null}
    </Screen>
  );
}

function ReportLoading() {
  return (
    <div className="grid gap-4" role="status" aria-label="Loading your report">
      <Skeleton className="h-24 w-full !rounded-md" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-56 w-full !rounded-md" />
        <Skeleton className="h-56 w-full !rounded-md" />
        <Skeleton className="h-56 w-full !rounded-md" />
        <Skeleton className="h-56 w-full !rounded-md" />
      </div>
    </div>
  );
}

function ReportBody({ report }: { report: MeetReport }) {
  if (report.totals.sent === 0 && report.totals.answered === 0) {
    return (
      <EmptyBlock
        title={report.totals.sub || "Nothing to report yet"}
        action={
          <Button href="/overview" size="sm">
            Find people
          </Button>
        }
      >
        Your weekly numbers show here once you have written to someone.
      </EmptyBlock>
    );
  }
  const weekly = report.weekly ?? [];
  const reasons = report.reasons_working ?? [];
  const times = report.response_times ?? [];
  const leftOut = report.left_out ?? [];
  const actions = report.actions ?? [];
  return (
    <div className="grid grid-cols-1 min-w-0 gap-5">
      <HeroStats totals={report.totals} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <WeeklyChart weekly={weekly} />
        <ReasonsChart reasons={reasons} />
        <ResponseTimeChart times={times} />
        <LeftOutChart leftOut={leftOut} />
      </div>
      {actions.length > 0 ? <ActionCards actions={actions} /> : null}
    </div>
  );
}

function HeroStats({ totals }: { totals: MeetReport["totals"] }) {
  return (
    <div className="grid grid-cols-1 gap-3">
      <p className="text-base text-ink-muted">{totals.sub}</p>
      <StatStrip
        items={[
          { value: totals.answered, label: "Answered" },
          { value: totals.sent, label: "Sent" },
          {
            value: totals.sent > 0 ? `${Math.round((totals.answered / totals.sent) * 100)}%` : "—",
            label: "Answer rate",
          },
        ]}
      />
    </div>
  );
}

function Tile({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-card border border-line bg-surface p-4 sm:p-5">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-sans-semibold text-ink">{title}</h2>
          {/* A finger cannot hover, so a phone reads the words the icon holds. */}
          {help ? <p className="mt-0.5 text-xs text-ink-muted sm:hidden">{help}</p> : null}
        </div>
        {help ? (
          <span className="text-xs text-ink-muted max-sm:hidden" title={help}>
            {"\u24d8"}
          </span>
        ) : null}
      </header>
      {children}
    </section>
  );
}

function WeeklyChart({ weekly }: { weekly: MeetReportWeek[] }) {
  const [hover, setHover] = useState<MeetReportWeek | null>(null);
  const max = useMemo(
    () => weekly.reduce((top, w) => Math.max(top, w.sent, w.answered), 0),
    [weekly],
  );
  if (max === 0) {
    return (
      <Tile title="Messages and answers each week">
        <p className="text-sm text-ink-muted">No sends yet in this window.</p>
      </Tile>
    );
  }
  return (
    <Tile title="Messages and answers each week" help="Each pair of bars is one Monday week.">
      <div className="flex min-h-[160px] items-end gap-1.5 max-sm:gap-0.5" role="list">
        {weekly.map((week, index) => {
          const active = hover?.week_start === week.week_start;
          return (
            <button
              type="button"
              key={week.week_start}
              role="listitem"
              className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-sm px-0.5 py-1 hover:bg-surface-raised"
              onMouseEnter={() => setHover(week)}
              onMouseLeave={() => setHover((h) => (h === week ? null : h))}
              onClick={() => setHover(week)}
              onFocus={() => setHover(week)}
              onBlur={() => setHover((h) => (h === week ? null : h))}
              aria-label={`${week.week_start}: ${week.sent} sent, ${week.answered} answered`}
            >
              <div className="flex h-32 w-full items-end gap-0.5">
                <div
                  className="w-full rounded-sm bg-accent-line transition-all"
                  style={{ height: `${barShare(week.sent, max) * 100}%` }}
                />
                <div
                  className="w-full rounded-sm bg-accent transition-all"
                  style={{ height: `${barShare(week.answered, max) * 100}%` }}
                />
              </div>
              {/* Twelve dates do not fit a phone, so it shows every third. */}
              <span
                className={`whitespace-nowrap text-2xs ${active ? "text-ink" : "text-ink-muted"} ${index % 3 ? "max-sm:invisible" : ""} max-sm:w-0 max-sm:self-start`}
              >
                {weekLabel(week.week_start)}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-ink-muted">
        <span className="flex items-center gap-3">
          <Swatch className="bg-accent-line" /> Sent
          <Swatch className="bg-accent" /> Answered
        </span>
        {hover ? (
          <span className="text-ink">
            Week of {hover.week_start}: {hover.sent} sent, {hover.answered} answered
          </span>
        ) : null}
      </div>
    </Tile>
  );
}

function ReasonsChart({ reasons }: { reasons: MeetReportReason[] }) {
  const max = reasons.reduce((top, row) => Math.max(top, row.sent), 0);
  if (reasons.length === 0) {
    return (
      <Tile title="What makes people answer">
        <p className="text-sm text-ink-muted">Nothing to show yet; needs at least one send.</p>
      </Tile>
    );
  }
  return (
    <Tile
      title="What makes people answer"
      help="Shared ground, how often it was tried and how often it answered."
    >
      <ul className="grid gap-3">
        {reasons.map((row) => (
          <li key={row.kind} className="grid grid-cols-[1fr_auto] items-center gap-3 text-sm">
            <div className="min-w-0">
              <p className="truncate text-ink">{row.label}</p>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-raised">
                <div
                  className="h-full rounded-full bg-accent-line"
                  style={{ width: `${barShare(row.sent, max) * 100}%` }}
                />
                <div
                  className="-mt-2 h-2 rounded-full bg-accent"
                  style={{ width: `${barShare(row.answered, max) * 100}%` }}
                />
              </div>
            </div>
            <span className="tabular-nums text-ink-muted">
              {row.answered} of {row.sent}
            </span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function ResponseTimeChart({ times }: { times: MeetReportResponseTime[] }) {
  const max = times.reduce((top, row) => Math.max(top, row.days), 0);
  if (times.length === 0) {
    return (
      <Tile title="How long they take to answer">
        <p className="text-sm text-ink-muted">No answers yet.</p>
      </Tile>
    );
  }
  return (
    <Tile title="How long they take to answer">
      <ul className="grid gap-3">
        {times.map((row) => {
          const band = responseBand(row.days);
          const colour =
            band === "quick" ? "bg-accent" : band === "normal" ? "bg-accent-line" : "bg-line";
          return (
            <li
              key={row.person_name}
              className="grid grid-cols-[6rem_1fr_auto] items-center gap-3 text-sm"
            >
              <span className="truncate text-ink">{row.person_name}</span>
              <div className="h-1 w-full rounded-full bg-surface-raised">
                <div
                  className={`h-full rounded-full ${colour}`}
                  style={{ width: `${barShare(row.days, Math.max(max, 1)) * 100}%` }}
                />
              </div>
              <span className="whitespace-nowrap text-right tabular-nums text-ink-muted">
                {row.days} {row.days === 1 ? "day" : "days"}
              </span>
            </li>
          );
        })}
      </ul>
    </Tile>
  );
}

function LeftOutChart({ leftOut }: { leftOut: MeetReportLeftOut[] }) {
  const max = leftOut.reduce((top, row) => Math.max(top, row.count), 0);
  if (leftOut.length === 0) {
    return (
      <Tile title="Left out this month, and why">
        <p className="text-sm text-ink-muted">Nobody was left out yet.</p>
      </Tile>
    );
  }
  return (
    <Tile title="Left out this month, and why">
      <ul className="grid gap-3">
        {leftOut.map((row) => (
          <li key={row.reason} className="grid grid-cols-[1fr_auto] items-center gap-3 text-sm">
            <div className="min-w-0">
              <p className="truncate text-ink">{row.label}</p>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-raised">
                <div
                  className="h-full rounded-full bg-line"
                  style={{ width: `${barShare(row.count, max) * 100}%` }}
                />
              </div>
            </div>
            <span className="tabular-nums text-ink-muted">{row.count}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

function ActionCards({ actions }: { actions: MeetReportAction[] }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-base font-sans-semibold text-ink">What to do with this</h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {actions.map((action) => (
          <article
            key={action.kind}
            className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4"
          >
            <p className="font-sans-semibold text-ink">{action.title}</p>
            <p className="text-sm text-ink-muted">{action.detail}</p>
            <ActionButton action={action} />
          </article>
        ))}
      </div>
    </section>
  );
}

function ActionButton({ action }: { action: MeetReportAction }) {
  const href = reportActionHref(action);
  if (!href) return null;
  return (
    <Button href={href} size="sm" variant="quiet" className="mt-auto border-solid self-start">
      {action.button_text}
    </Button>
  );
}

function Swatch({ className }: { className: string }) {
  return <span aria-hidden className={`inline-block h-2 w-2 rounded-full ${className}`} />;
}

function weekLabel(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  const month = date.toLocaleString("en", { month: "short", timeZone: "UTC" });
  return `${month} ${date.getUTCDate()}`;
}
