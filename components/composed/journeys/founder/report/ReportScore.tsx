import { Badge } from "@/components/ui/Badge";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { Ic } from "@/components/ui/kit";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TextLink } from "@/components/ui/TextLink";
import type { SiteLookup } from "@/lib/founder/reports-api";
import {
  AREA,
  AREAS,
  scoreOf,
  verdict,
  type SiteArea,
  type SiteFinding,
} from "@/lib/founder/site-score";

const ROUND = 2 * Math.PI * 52;

function Ring({ points }: { points: number }) {
  const good = points >= 85;
  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" strokeWidth="9" className="stroke-line" />
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(ROUND * points) / 100} ${ROUND}`}
          className={`transition-all duration-slow ease-emphasized ${good ? "stroke-success" : "stroke-accent"}`}
        />
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center">
        <span className="text-3xl font-sans-semibold tabular-nums text-ink">{points}</span>
        <span className="text-xs text-ink-muted">of 100</span>
      </p>
    </div>
  );
}

function AreaTile({
  area,
  findings,
  chosen,
  onPick,
}: {
  area: SiteArea;
  findings: SiteFinding[];
  chosen: boolean;
  onPick: () => void;
}) {
  const own = findings.filter((finding) => finding.area === area);
  const { passed, total } = scoreOf(own);
  if (!total) return null;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onPick}
      className={`rounded-card border p-4 text-left transition duration-fast ease-standard active:translate-y-px ${
        chosen
          ? "border-accent bg-accent-subtle"
          : "border-line bg-surface hover:border-line-strong hover:bg-surface-raised"
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-sans-semibold text-ink">
        <span className="text-accent">
          <Ic n={AREA[area].icon} size="s" />
        </span>
        {AREA[area].label}
        <span className="ml-auto tabular-nums text-ink-muted">{`${passed}/${total}`}</span>
      </span>
      <ProgressBar
        value={passed / total}
        tone={passed === total ? "success" : "ink"}
        thick
        className="mt-3"
      />
      <span className="mt-2 block text-xs text-ink-muted">
        {passed === total ? "Nothing to fix" : `${total - passed} to fix. ${AREA[area].about}`}
      </span>
    </button>
  );
}

/** The whole report at a glance: the score, what it means, and the four areas. An area shows
 * only its own fixes below. */
export function ReportScore({
  name,
  address,
  findings,
  lookup,
  facts,
  area,
  onArea,
}: {
  name: string;
  address: string;
  findings: SiteFinding[];
  lookup: SiteLookup | null;
  /** Short facts such as "Opens in 0.6 seconds". */
  facts: string[];
  area: SiteArea | null;
  onArea: (area: SiteArea | null) => void;
}) {
  const score = scoreOf(findings);
  const fixFirst = findings.filter((each) => !each.passed && each.impact === "high").length;
  return (
    <section
      aria-label="Your score"
      className="grid grid-cols-1 items-center gap-6 rounded-card border border-line bg-surface p-5 shadow-sm lg:grid-cols-2"
    >
      <div className="flex flex-wrap items-center gap-5">
        <Ring points={score.points} />
        <div className="min-w-0 flex-1 basis-56">
          <p className="flex items-center gap-2 text-sm text-ink-muted">
            <CompanyLogo logoUrl={lookup?.facts?.logo_url ?? null} seed={address} size="xs" />
            <TextLink href={`https://${address}`} external>
              {address}
            </TextLink>
          </p>
          <h2 className="mt-1 text-balance text-xl font-sans-semibold text-ink">
            {verdict(score, fixFirst)}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {`${score.passed} of ${score.total} checks pass for ${name || address}. The ones that matter more count for more.`}
          </p>
          {facts.length ? (
            <p className="mt-3 flex flex-wrap gap-1.5">
              {facts.map((fact) => (
                <Badge key={fact}>{fact}</Badge>
              ))}
            </p>
          ) : null}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {AREAS.map((each) => (
          <AreaTile
            key={each}
            area={each}
            findings={findings}
            chosen={area === each}
            onPick={() => onArea(area === each ? null : each)}
          />
        ))}
      </div>
    </section>
  );
}
