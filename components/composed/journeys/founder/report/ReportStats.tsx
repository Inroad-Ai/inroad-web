import { Card } from "@/components/ui/Card";

import { SoonTag } from "../SoonTag";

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

const NOT_YET = ["How fast it opens", "Safety checks", "AI assistants can read it"];

/** Only the first number comes from a real read; the other checks are not made yet. */
export function ReportStats({ found, total }: { found: number; total: number }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Card as="li" padding="sm" className="flex items-center gap-3">
        <Ring share={total ? found / total : 0} />
        <div className="min-w-0 text-sm">
          <p className="text-ink-muted">Clear to a buyer</p>
          <p className="font-sans-semibold text-ink">
            {found} of {total} answers found
          </p>
        </div>
      </Card>
      {NOT_YET.map((label) => (
        <Card as="li" key={label} padding="sm" className="flex items-center gap-3">
          <Ring share={0} />
          <div className="min-w-0 text-sm">
            <p className="text-ink-muted">{label}</p>
            <SoonTag />
          </div>
        </Card>
      ))}
    </ul>
  );
}
