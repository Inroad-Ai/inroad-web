import { Ic } from "@/components/ui/kit";
import { fitReasons } from "@/lib/jobs/row";
import type { Company } from "@/lib/types";

/** Two reasons it fits and the one thing against it, for a list row or, `ticked`, a card. */
export function JobReasons({ row, ticked = false }: { row: Company; ticked?: boolean }) {
  const reasons = fitReasons(row);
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
        <p key={reason} className="flex gap-1.5">
          {ticked ? (
            <span className="shrink-0 text-success">
              <Ic n="check" size="s" />
            </span>
          ) : null}
          <span className="min-w-0">{reason}</span>
        </p>
      ))}
      {gap ? <p className="text-warning">{gap}</p> : null}
    </div>
  );
}
