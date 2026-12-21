import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Provenance } from "@/components/ui/Provenance";

const ROWS = [
  {
    name: "Ledgerline",
    hiring: "Hiring for Senior Backend Engineer, Metering",
    reason: "The role lists Go, Postgres and Kafka. You have used all three in production.",
    source: "verified",
    score: 82,
  },
  {
    name: "Vellum Systems",
    hiring: "Hiring for Backend Engineer, Eval Runtime",
    reason: "The role needs Go and Postgres, with some Python.",
    source: "verified",
    score: 71,
  },
  {
    name: "Quarry",
    hiring: "Possible signal: raised a seed round",
    reason: "Funding is a growth signal, not a hiring statement. Check their team page first.",
    source: "signal",
    score: 64,
  },
] as const;

/**
 * A still of the Discover screen for a made-up user, so a visitor sees what the
 * product gives back. Every name here is invented and the frame says so.
 */
export function ProductView() {
  return (
    <figure className="mx-auto w-full max-w-4xl">
      <div className="overflow-hidden rounded-card border border-line-strong bg-surface text-left">
        <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
          <span className="font-sans-semibold text-sm text-ink">Discover</span>
          <span className="text-xs text-ink-muted">Goal: a senior backend role in Europe</span>
        </div>
        <ul className="divide-y divide-line">
          {ROWS.map((row) => (
            <li key={row.name} className="flex items-start gap-3 px-4 py-3.5">
              <CompanyLogo logoUrl={null} seed={row.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="font-sans-semibold text-sm text-ink">{row.name}</p>
                <p className="text-xs text-ink-muted">{row.hiring}</p>
                <p className="mt-1.5 text-sm text-ink">{row.reason}</p>
                <div className="mt-2">
                  <Provenance kind={row.source} />
                </div>
              </div>
              <Badge tone="neutral">Fit {row.score}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-center text-xs text-ink-muted">
        Example with invented companies and people.
      </figcaption>
    </figure>
  );
}
