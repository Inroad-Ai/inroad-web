import Link from "next/link";

import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import type { WeekRow } from "@/lib/data/meet-home";
import { progressSteps } from "@/lib/data/meet-people-view";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";

import { StopSearch } from "./StopSearch";

export function ThisWeek({ rows }: { rows: WeekRow[] }) {
  return (
    <section className="rounded-card border border-line p-4">
      <h2 className="font-sans-semibold text-ink">This week</h2>
      {rows.length ? (
        <ul className="mt-2 grid grid-cols-1 gap-1">
          {rows.map((row) => (
            <li key={row.key}>
              <Link
                href={row.href}
                className={`grid min-h-11 grid-cols-label-value items-center gap-2 rounded-sm px-2 text-sm ${row.today ? "bg-accent-subtle" : "hover:bg-surface-raised"}`}
              >
                <span
                  className={row.today ? "font-sans-semibold text-accent-hover" : "text-ink-muted"}
                >
                  {row.day}
                </span>
                <span className="line-clamp-2 min-w-0 break-words py-1 text-ink">{row.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">No calls or promises this week.</p>
      )}
    </section>
  );
}

/** Shown only while a search runs, with the way to stop it. */
export function WorkingNow({ goalId, run }: { goalId: string; run: MeetPeopleRun | null }) {
  return (
    <PipelineLoader
      heading="Working now"
      steps={toLoaderSteps(progressSteps(run))}
      working
      startedAt={run?.started_at ? Date.parse(run.started_at) : null}
      action={<TextLink href="/live">Watch</TextLink>}
    >
      {run && !run.stop ? <StopSearch goalId={goalId} run={run} /> : null}
    </PipelineLoader>
  );
}
