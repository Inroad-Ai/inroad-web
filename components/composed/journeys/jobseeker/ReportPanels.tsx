import { Panel } from "@/components/ui/Panel";
import { TextLink } from "@/components/ui/TextLink";
import type { OverviewInsights } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";
import { jobCompanyName } from "@/lib/jobs/company-name";
import { PIPELINE_STAGES } from "@/lib/types/company";
import type { OverviewStats } from "@/lib/types/pipeline";
import { STAGE_WORDS } from "@/lib/workspace/stage-words";

export function ReportPanels({
  stats,
  insights,
}: {
  stats: OverviewStats;
  insights: OverviewInsights;
}) {
  const most = Math.max(1, ...stats.companies_by_week.map((week) => week.count));
  const hiring = insights.hiring ?? [];
  return (
    <>
      <Panel title="Where they stand">
        <dl className="grid gap-1 text-sm">
          {PIPELINE_STAGES.map((stage) => (
            <div key={stage} className="flex justify-between gap-3">
              <dt className="text-ink-muted">{STAGE_WORDS[stage]}</dt>
              <dd className="tabular-nums text-ink">{stats.by_stage[stage] ?? 0}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel title="Contacted">
        <p className="text-sm text-ink">
          {stats.contacted_within_window} in the last {stats.contacted_window_days} days
        </p>
        <p className="text-sm text-ink-muted">
          {stats.contacted_within_prior_window} in the {stats.contacted_window_days} days before
        </p>
      </Panel>
      <Panel title="Companies added each week">
        <ul className="grid gap-2 text-sm">
          {stats.companies_by_week.map((week) => (
            <li key={week.week_start} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3">
              <span className="text-ink-muted">{listDate(week.week_start)}</span>
              <svg
                aria-hidden
                className="h-2 w-full"
                preserveAspectRatio="none"
                viewBox="0 0 100 8"
              >
                <rect width={(week.count / most) * 100} height="8" className="fill-accent" />
              </svg>
              <span className="tabular-nums text-ink">{week.count}</span>
            </li>
          ))}
        </ul>
      </Panel>
      {hiring.length > 0 ? (
        <Panel title="Hiring now">
          <ul className="grid gap-2 text-sm">
            {hiring.map((row) => (
              <li key={row.company_id} className="flex flex-wrap justify-between gap-2">
                <TextLink href={`/companies/${row.company_id}`}>
                  {jobCompanyName({
                    domain: row.domain,
                    homepage_title: row.homepage_title ?? null,
                  })}
                </TextLink>
                <span className="text-ink-muted">{row.new_roles_30d} new roles in 30 days</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </>
  );
}
