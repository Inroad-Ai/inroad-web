import { Card } from "@/components/ui/Card";
import type { ProductRef } from "@/lib/data/founder";
import { useSiteCheck } from "@/lib/data/founder-reports";
import { siteStats } from "@/lib/founder/site-check";

const ROUND = 2 * Math.PI * 19;

function Ring({ share }: { share: number }) {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true" className="shrink-0">
      <circle cx="23" cy="23" r="19" fill="none" strokeWidth="5" className="stroke-line" />
      {share > 0 ? (
        <circle
          cx="23"
          cy="23"
          r="19"
          fill="none"
          strokeWidth="5"
          strokeDasharray={`${ROUND * share} ${ROUND}`}
          transform="rotate(-90 23 23)"
          className={share === 1 ? "stroke-success" : "stroke-accent"}
        />
      ) : null}
    </svg>
  );
}

/** The first number comes from the read of the site, the others from fetching it. */
export function ReportStats({
  target,
  found,
  total,
}: {
  target: ProductRef;
  found: number;
  total: number;
}) {
  const check = useSiteCheck(target);
  const stats = [
    {
      label: "Clear to a buyer",
      value: `${found} of ${total} answers found`,
      share: total ? found / total : 0,
      problems: [] as string[],
    },
    ...siteStats(check.status === "ready" ? check.data : null, check.status === "error"),
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card as="li" key={stat.label} padding="sm" className="flex items-start gap-3">
          <Ring share={stat.share} />
          <div className="min-w-0 text-sm">
            <p className="text-ink-muted">{stat.label}</p>
            <p className="font-sans-semibold text-ink">{stat.value}</p>
            {stat.problems.length ? (
              <details className="text-ink-muted">
                <summary className="cursor-pointer py-1 text-accent max-sm:py-3">See why</summary>
                <ul className="grid gap-1 break-words">
                  {stat.problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </div>
        </Card>
      ))}
    </ul>
  );
}
