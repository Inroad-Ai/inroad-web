import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { Widen } from "@/lib/api-client/client";
import { searchOutcome } from "@/lib/data/search-outcome";
import type { MatchSummary } from "@/lib/data/types";

/** How the last search went, why more was not added, and ways to look wider. */
export function SearchOutcomeCard({
  match,
  busy,
  onWiden,
}: {
  match: MatchSummary;
  busy: boolean;
  onWiden: (widen: Widen) => void;
}) {
  const outcome = searchOutcome(match);
  if (!outcome) return null;
  const options = match.widenOptions ?? [];
  // A nudge says the same with a link, so a line it repeats is left out.
  const advice = [...match.notes, ...match.suggestions].filter(
    (line) => !match.nudges.some((nudge) => nudge.text === line),
  );
  const more = [...outcome.rest, ...advice];

  return (
    <section
      aria-label="Last search"
      className="grid gap-3 rounded-card border border-line px-4 py-3 text-sm text-ink-muted"
    >
      <div>
        <p className="font-sans-semibold text-ink">{outcome.headline}</p>
        {outcome.reasons.length > 0 ? (
          <p className="mt-1">Mostly left out: {outcome.reasons.join(", ")}.</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {options.map((option) => (
          <Button
            key={option.key}
            size="sm"
            variant="quiet"
            disabled={busy}
            onClick={() => onWiden(option.key)}
          >
            {option.label} ({option.count})
          </Button>
        ))}
        <TextLink href="/profile">Add another job title</TextLink>
        {options.length > 0 ? (
          <span className="text-xs">A wider search is for one time only.</span>
        ) : null}
      </div>
      {more.length > 0 || match.nudges.length > 0 ? (
        <details>
          <summary className="cursor-pointer text-ink">More about this search</summary>
          <ul className="mt-2 grid list-disc gap-1 pl-5">
            {more.map((line) => (
              <li key={line}>{line}</li>
            ))}
            {match.nudges.map((nudge) => (
              <li key={nudge.text}>
                {nudge.text} <TextLink href="/profile">Update your profile</TextLink>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
