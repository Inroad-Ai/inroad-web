import Link from "next/link";

import { Panel } from "@/components/ui/Panel";
import { PipelineLoader } from "@/components/ui/PipelineLoader";
import { TextLink } from "@/components/ui/TextLink";
import type { MeetPeopleRun } from "@/lib/api-client/meet-people";
import type { WeekRow } from "@/lib/data/meet-home";
import { progressSteps } from "@/lib/data/meet-people-view";
import { toLoaderSteps } from "@/lib/data/pipeline-loader";

import { StopSearch } from "./StopSearch";

export function ThisWeek({ rows }: { rows: WeekRow[] }) {
  return (
    <Panel title="This week">
      {rows.length ? (
        <ul className="grid gap-1 text-sm">
          {rows.map((row) => (
            <li key={row.key}>
              <Link
                href={row.href}
                className="flex gap-3 rounded-sm py-1 hover:bg-surface-raised max-sm:min-h-11 max-sm:items-center"
              >
                <span className="w-14 shrink-0 text-ink-muted">{row.day}</span>
                <span className="line-clamp-2 min-w-0 break-words text-ink">{row.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-muted">No call or promise is set for this week.</p>
      )}
    </Panel>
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
