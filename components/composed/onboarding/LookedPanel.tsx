import { Button } from "@/components/ui/Button";
import { Ic } from "@/components/ui/kit";
import { Spinner } from "@/components/ui/Spinner";
import { StatusDot } from "@/components/ui/StatusDot";
import { LOOKUP_PLACES } from "@/lib/onboarding/greeting";
import type { LookedLine } from "@/lib/onboarding/live";

import type { LookupState } from "./StepFound";

function Mark({ state }: { state: LookedLine["state"] }) {
  if (state === "reading") return <Spinner label="Reading" />;
  if (state === "found") {
    return (
      <span className="text-success motion-safe:animate-arrive">
        <Ic n="check" size="xs" />
      </span>
    );
  }
  return <StatusDot state="idle" />;
}

/** Step 1's panel: each place we read about the person, and what it gave. While the lookup
 * runs, a source being read shows a spinner, then a tick. */
export function LookedPanel({
  lines,
  lookup,
  skipped = false,
  onSkip,
}: {
  lines: LookedLine[];
  lookup: LookupState;
  /** The person stopped the lookup. */
  skipped?: boolean;
  /** Stops waiting for the lookup. Shown only while it runs. */
  onSkip?: () => void;
}) {
  const empty =
    lookup === "loading"
      ? `Checking public pages that match your email: ${LOOKUP_PLACES}.`
      : lookup === "down"
        ? "The lookup did not finish. You can try it again."
        : skipped
          ? "You skipped the lookup. Nothing was read."
          : `We checked ${LOOKUP_PLACES} for your email. None had a public page for you.`;
  // After a skip nothing is waiting any more, so only what was read stays listed.
  const shown = skipped ? lines.filter((item) => item.state === "found") : lines;
  return (
    <div>
      <h2 className="text-sm font-sans-semibold text-ink">Where we looked</h2>
      {shown.length ? (
        <ul className="mt-3 grid gap-3">
          {shown.map((item) => (
            <li key={item.label} className="flex gap-2">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                <Mark key={item.state} state={item.state} />
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-sm font-sans-semibold ${
                    item.state === "found" ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  {item.label}
                </span>
                <span className="block text-xs text-ink-muted">{item.found}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">{empty}</p>
      )}
      {lookup === "loading" && onSkip ? (
        <Button variant="quiet" size="sm" className="mt-3 min-h-9" onClick={onSkip}>
          Skip the lookup
        </Button>
      ) : null}
      <p className="mt-5 text-xs text-ink-muted">
        Public pages and what you add. We never guess age, gender, religion, health or family.
      </p>
    </div>
  );
}
