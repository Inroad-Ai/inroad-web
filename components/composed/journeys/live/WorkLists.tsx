import { Panel } from "@/components/ui/Panel";
import { Spinner } from "@/components/ui/Spinner";
import { TextLink } from "@/components/ui/TextLink";
import type { WorkItem } from "@/lib/api-client/client";
import { agoText } from "@/lib/data/meet-people-view";
import { workHref, workResult, workTitle } from "@/lib/work/work";

/** Every job that is running, whoever started it. */
export function RunningList({ items }: { items: WorkItem[] }) {
  return (
    <Panel title={`Running now (${items.length})`}>
      <ul className="grid gap-3 text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3">
            <Spinner />
            <span className="min-w-0 flex-1 text-ink">{workTitle(item)}</span>
            <span className="shrink-0 text-ink-muted">started {agoText(item.started_at)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** The last few jobs that ended, each with what came of it. */
export function FinishedList({ items }: { items: WorkItem[] }) {
  return (
    <Panel title="Finished">
      <ul className="divide-y divide-line text-sm">
        {items.map((item) => {
          const href = item.status === "completed" ? workHref(item) : null;
          return (
            <li key={item.id} className="flex items-start gap-4 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="font-sans-semibold text-ink">
                  {href ? <TextLink href={href}>{workTitle(item)}</TextLink> : workTitle(item)}
                </p>
                <p className={item.status === "failed" ? "text-warning" : "text-ink-muted"}>
                  {workResult(item)}
                </p>
              </div>
              <span className="shrink-0 text-ink-muted">
                {agoText(item.finished_at ?? item.started_at)}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
