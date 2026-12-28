import { fitReasons } from "@/lib/jobs/row";
import type { Company } from "@/lib/types";

/** Two reasons it fits and the one thing against it, for a list row. */
export function JobReasons({ row }: { row: Company }) {
  const reasons = fitReasons(row.fit_reasons);
  const gap = row.match_facts?.gap;
  if (reasons.length === 0 && !gap) {
    return (
      <p className="line-clamp-2 max-w-md text-sm text-ink">
        {row.profile?.what_it_does ?? row.homepage_description ?? "Not read yet"}
      </p>
    );
  }
  return (
    <div className="grid max-w-md gap-0.5 text-sm text-ink">
      {reasons.map((reason) => (
        <p key={reason}>{reason}</p>
      ))}
      {gap ? <p className="text-warning">{gap}</p> : null}
    </div>
  );
}
