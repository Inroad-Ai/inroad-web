import { isEarlyScore } from "@/lib/jobs/row";
import type { Company } from "@/lib/types";

/** A job's fit out of 100, and that it can still change while its search runs. */
export function JobScore({
  row,
  searching,
}: {
  row: Pick<Company, "fit_score" | "created_at">;
  searching: boolean;
}) {
  return (
    <span className="tabular-nums text-ink">
      <span className="whitespace-nowrap">
        {row.fit_score == null ? "Not scored" : `${row.fit_score} of 100`}
      </span>
      {isEarlyScore(row, searching) ? (
        <span className="block text-xs text-ink-muted">Early score, it can change</span>
      ) : null}
    </span>
  );
}
