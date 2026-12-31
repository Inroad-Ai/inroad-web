import { Panel } from "@/components/ui/Panel";
import type { FounderRun } from "@/lib/api-client/client";
import { listDate } from "@/lib/founder/customers";

export function RecentActivity({ run }: { run: FounderRun | null }) {
  if (!run) return null;
  const rows = [
    run.finished_at && run.status === "completed"
      ? {
          when: run.finished_at,
          what: `Search finished with ${run.customers?.length ?? 0} companies`,
        }
      : null,
    run.finished_at && run.status === "failed"
      ? { when: run.finished_at, what: "Search did not finish" }
      : null,
    { when: run.created_at, what: `Search started for ${run.product.name}` },
  ].filter((row): row is { when: string; what: string } => row !== null);
  return (
    <Panel title="Recent activity">
      <ul className="grid gap-2 text-sm">
        {rows.map((row) => (
          <li key={row.what} className="flex gap-3">
            <span className="w-14 shrink-0 text-ink-muted">{listDate(row.when)}</span>
            <span className="min-w-0 break-words text-ink">{row.what}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
