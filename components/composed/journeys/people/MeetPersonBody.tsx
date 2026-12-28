import { EvidenceChip } from "@/components/composed/outreach/EvidenceChip";
import { Avatar } from "@/components/ui/Avatar";
import type { MeetPerson } from "@/lib/api-client/meet-people";
import { NO_FIT_DETAILS, fitPointsLabel, fitRows, fitSummary } from "@/lib/data/meet-people-view";
import { useEmailFinders } from "@/lib/data/use-email-rule";

import { EmailRuleBlock } from "./EmailRuleBlock";
import { FitMark } from "./FitMark";
import { PersonFacts } from "./PersonFacts";
import { PersonQuotes } from "./PersonQuotes";

const BAND_CLASS = {
  strong: "text-success",
  good: "text-ink-muted",
  possible: "text-warning",
} as const;

const POINTS_CLASS = {
  match: "text-success",
  partial: "text-ink-muted",
  unknown: "text-ink-muted",
  no: "text-warning",
} as const;

export function MeetPersonBody({ person, goalId }: { person: MeetPerson; goalId: string }) {
  const rows = fitRows(person);
  const summary = fitSummary(person);
  const finders = useEmailFinders();
  const ground = person.common_ground ?? [];
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={person.name} size="lg" />
        <div className="min-w-0">
          <p className="text-lg font-sans-semibold text-ink">{person.name}</p>
          <p className="text-sm text-ink-muted">
            {[person.title, person.org, person.place].filter(Boolean).join(" · ")}
          </p>
          <EvidenceChip evidence={person.evidence} />
        </div>
      </div>
      <section className="rounded-card border border-accent-line bg-accent-subtle px-4 py-3">
        <h3 className="text-xs font-sans-semibold text-accent-hover">Why you two</h3>
        {ground.length ? (
          <ul className="mt-1 grid gap-2 text-ink">
            {ground.map((item) => (
              <li key={`${item.kind}:${item.text}`}>{item.text}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-ink-muted">Nothing in common found yet</p>
        )}
      </section>
      <PersonQuotes person={person} />
      <PersonFacts person={person} />
      <section>
        <h3 className="font-sans-semibold text-ink">
          {person.fit != null ? `Why this fit, ${person.fit} of 100` : "Why this fit"}
        </h3>
        {summary ? (
          <p className={`mt-1 text-sm ${BAND_CLASS[summary.band]}`}>{summary.text}</p>
        ) : null}
        {rows.length ? (
          <ul className="mt-2 grid gap-1.5 text-sm">
            {rows.map((row) => (
              <li key={row.criterion} className="flex items-start gap-2">
                <FitMark result={row.result} />
                <span className="min-w-0 flex-1 text-ink">
                  <span className="font-sans-semibold">{row.criterion}</span>
                  {row.evidence ? <span className="text-ink-muted"> · {row.evidence}</span> : null}
                </span>
                <span className={`tabular-nums font-sans-semibold ${POINTS_CLASS[row.result]}`}>
                  {fitPointsLabel(row.points)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">{NO_FIT_DETAILS}</p>
        )}
      </section>
      <EmailRuleBlock person={person} goalId={goalId} finders={finders} />
    </>
  );
}
