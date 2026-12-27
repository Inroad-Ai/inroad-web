import { LiveSteps } from "@/components/composed/progress/LiveSteps";
import { Notice } from "@/components/ui/Notice";
import { TextLink } from "@/components/ui/TextLink";
import type { MatchSummary } from "@/lib/data/types";

/** What the running or last search says: live steps, why others were left out, next steps. */
export function JobSearchStatus({
  match,
  foundNone = false,
}: {
  match: MatchSummary;
  /** The list is empty, so the reasons are what the person needs: show them open. */
  foundNone?: boolean;
}) {
  if (match.state === "running") {
    return (
      <LiveSteps
        title="Finding more jobs"
        intro="New jobs appear in the list as they are found. You can leave this page."
        steps={(match.steps ?? []).map((step) => ({ ...step, detail: step.detail ?? null }))}
        working
      />
    );
  }
  const finished = match.state === "done" || match.state === "failed";
  // A nudge says the same with a link, so a line it repeats is left out.
  const advice = [...match.notes, ...match.suggestions].filter(
    (line) => !match.nudges.some((nudge) => nudge.text === line),
  );
  const hasDetail =
    match.checked !== null ||
    match.leftOut.length > 0 ||
    match.suggestions.length > 0 ||
    match.notes.length > 0 ||
    match.nudges.length > 0;
  return (
    <>
      {match.state === "failed" ? (
        <Notice boxed>{match.error ?? "The last search did not finish."}</Notice>
      ) : null}
      {finished && hasDetail ? (
        <details
          key={String(foundNone)}
          open={foundNone}
          className="rounded-card border border-line px-4 py-3 text-sm"
        >
          <summary className="cursor-pointer font-sans-semibold text-ink">
            About the last search
          </summary>
          <div className="mt-3 grid gap-2 text-ink-muted">
            {match.checked !== null ? <p>Checked {match.checked} openings.</p> : null}
            {match.leftOut.length > 0 ? (
              <div>
                <p className="text-ink">Why others were left out</p>
                <ul className="mt-1 list-disc pl-5">
                  {match.leftOut.map((entry) => (
                    <li key={`${entry.name}-${entry.why}`}>
                      {entry.count === null
                        ? entry.why
                        : `${entry.count} ${entry.count === 1 ? "opening" : "openings"}. ${entry.why}`}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {advice.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {match.nudges.map((nudge) => (
              <p key={nudge.text}>
                {nudge.text} <TextLink href="/profile">Update your profile</TextLink>
              </p>
            ))}
          </div>
        </details>
      ) : null}
    </>
  );
}
